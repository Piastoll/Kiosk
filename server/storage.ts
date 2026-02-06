import {
    menuItems,
    orders,
    orderItems,
    type MenuItem,
    type InsertMenuItem,
    type Order,
    type InsertOrder,
    type OrderItem,
    type InsertOrderItem,
    type OrderWithItems
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
    getMenuItems(): Promise<MenuItem[]>;
    createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
    createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
    getOrders(): Promise<OrderWithItems[]>;
    getOrder(id: number): Promise<OrderWithItems | undefined>;
    updateOrderStatus(id: number, status: string): Promise<Order>;
}

export class DatabaseStorage implements IStorage {
    async getMenuItems(): Promise<MenuItem[]> {
        return await db.select().from(menuItems);
    }

    async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
        const [newItem] = await db.insert(menuItems).values(item).returning();
        return newItem;
    }

    async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
        return await db.transaction(async (tx) => {
            const [newOrder] = await tx.insert(orders).values(order).returning();

            if (items.length > 0) {
                await tx.insert(orderItems).values(
                    items.map(item => ({ ...item, orderId: newOrder.id }))
                );
            }

            return newOrder;
        });
    }

    async getOrders(): Promise<OrderWithItems[]> {
        return await db.query.orders.findMany({
            with: { items: true },
            orderBy: [desc(orders.createdAt)]
        });
    }

    async getOrder(id: number): Promise<OrderWithItems | undefined> {
        return await db.query.orders.findFirst({
            where: eq(orders.id, id),
            with: { items: true }
        });
    }

    async updateOrderStatus(id: number, status: string): Promise<Order> {
        const [updatedOrder] = await db.update(orders)
            .set({ status })
            .where(eq(orders.id, id))
            .returning();
        return updatedOrder;
    }
}

export const storage = new DatabaseStorage();
