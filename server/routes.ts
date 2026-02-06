import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // WebSocket Setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/kds' });

  function broadcast(type: string, payload: any) {
    const message = JSON.stringify({ type, payload });
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  app.get(api.menu.list.path, async (req, res) => {
    const menu = await storage.getMenuItems();
    res.json(menu);
  });

  app.post(api.menu.create.path, async (req, res) => {
      const item = await storage.createMenuItem(req.body);
      res.status(201).json(item);
  });

  app.post(api.orders.create.path, async (req, res) => {
    try {
        const { items, totalAmount, notes } = req.body;
        // Generate daily incremental order number
        // For simplicity using a timestamp-based ID
        const orderNumber = `#${Math.floor(Date.now() % 10000).toString().padStart(4, '0')}`;

        const order = await storage.createOrder({
            orderNumber,
            totalAmount,
            notes,
            status: "new"
        }, items);

        // Fetch full order with items to broadcast
        const fullOrder = await storage.getOrder(order.id);
        
        broadcast("order_created", fullOrder);
        res.status(201).json(fullOrder);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get(api.orders.list.path, async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.get(api.orders.get.path, async (req, res) => {
      const order = await storage.getOrder(Number(req.params.id));
      if (!order) return res.status(404).json({ message: "Not found" });
      res.json(order);
  });

  app.patch(api.orders.updateStatus.path, async (req, res) => {
    const { status } = req.body;
    const order = await storage.updateOrderStatus(Number(req.params.id), status);
    
    // Broadcast update
    const fullOrder = await storage.getOrder(order.id);
    broadcast("order_updated", fullOrder);
    
    res.json(order);
  });

  // Seed Menu if empty
  const existingMenu = await storage.getMenuItems();
  if (existingMenu.length === 0) {
      const sampleMenu = [
          { name: "Classic Burger", price: 1200, category: "Burgers", description: "Beef patty, cheddar, lettuce, tomato", available: true },
          { name: "Cheese Pizza", price: 1400, category: "Pizza", description: "Tomato sauce, mozzarella, basil", available: true },
          { name: "Caesar Salad", price: 950, category: "Salads", description: "Romaine, parmesan, croutons", available: true },
          { name: "Fries", price: 400, category: "Sides", description: "Crispy salted fries", available: true },
          { name: "Soda", price: 250, category: "Drinks", description: "Coke, Sprite, or Fanta", available: true },
          { name: "Chocolate Cake", price: 650, category: "Dessert", description: "Rich chocolate layer cake", available: true },
      ];
      for (const item of sampleMenu) {
          await storage.createMenuItem(item);
      }
  }

  return httpServer;
}
