import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type OrderStatus } from "@shared/routes";
import { type Order, type OrderItem } from "@shared/schema";

type OrderWithItems = Order & { items: OrderItem[] };

// GET /api/orders
export function useOrders() {
  return useQuery({
    queryKey: [api.orders.list.path],
    queryFn: async () => {
      const res = await fetch(api.orders.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch orders");
      return await res.json() as OrderWithItems[];
    },
    // Poll every 10 seconds as a fallback to WebSocket
    refetchInterval: 10000, 
  });
}

// GET /api/orders/:id
export function useOrder(id: number) {
  return useQuery({
    queryKey: [api.orders.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.orders.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch order");
      return await res.json() as OrderWithItems;
    },
  });
}

// POST /api/orders
export type CreateOrderInput = {
  items: {
    menuItemId: number;
    quantity: number;
    price: number;
    name: string;
  }[];
  totalAmount: number;
  notes?: string;
};

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateOrderInput) => {
      // Validate with shared schema
      const validated = api.orders.create.input.parse(data);
      const res = await fetch(api.orders.create.path, {
        method: api.orders.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
           // Parse error from Zod response if available
           const err = await res.json();
           throw new Error(err.message || "Validation failed");
        }
        throw new Error("Failed to create order");
      }
      return await res.json() as Order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.orders.list.path] });
    },
  });
}

// PATCH /api/orders/:id/status
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) => {
      const validated = api.orders.updateStatus.input.parse({ status });
      const url = buildUrl(api.orders.updateStatus.path, { id });
      
      const res = await fetch(url, {
        method: api.orders.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update status");
      return await res.json() as Order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.orders.list.path] });
    },
  });
}
