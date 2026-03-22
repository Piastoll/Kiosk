import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertMenuItem, type MenuItem } from "@/lib/api";

// GET /api/menu
export function useMenu() {
  return useQuery({
    queryKey: [api.menu.list.path],
    queryFn: async () => {
      console.log("Fetching menu from:", api.menu.list.path);
      const res = await fetch(api.menu.list.path);
      console.log("Menu response status:", res.status);
      if (!res.ok) {
        const error = await res.text();
        console.error("Menu fetch error:", error);
        throw new Error("Failed to fetch menu");
      }
      const data = await res.json() as MenuItem[];
      console.log("Menu items received:", data);
      return data;
    },
  });
}

// POST /api/menu (Admin/Seeding)
export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMenuItem) => {
      const validated = api.menu.create.input.parse(data);
      const res = await fetch(api.menu.create.path, {
        method: api.menu.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create menu item");
      return await res.json() as MenuItem;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.menu.list.path] }),
  });
}
