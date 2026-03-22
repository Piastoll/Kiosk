// API Routes and URL Builder
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

console.log("API_BASE_URL:", API_BASE_URL);

export const api = {
  menu: {
    list: { path: `${API_BASE_URL}/api/menu/list` },
    create: { path: `${API_BASE_URL}/api/menu/create` },
  },
  orders: {
    list: { path: `${API_BASE_URL}/api/orders/list` },
    get: (id: number) => ({ path: `${API_BASE_URL}/api/orders/${id}` }),
    create: { path: `${API_BASE_URL}/api/orders/create` },
    updateStatus: (id: number) => ({ path: `${API_BASE_URL}/api/orders/${id}/status` }),
  },
  ws: {
    kds: `${API_BASE_URL.replace("http", "ws")}/ws/kds`,
  },
};

export function buildUrl(endpoint: string, params?: Record<string, any>): string {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }
  return url.toString();
}

// Types
export type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: string;
  description?: string;
  image_url?: string;
  available: boolean;
};

export type OrderItem = {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  menu_item: MenuItem;
};

export type Order = {
  id: number;
  order_number: string;
  status: "pending" | "preparing" | "completed";
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

export type InsertMenuItem = Omit<MenuItem, "id">;
export type OrderStatus = "pending" | "preparing" | "completed";
