import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertMenuItem } from "@shared/routes";
import { type MenuItem } from "@shared/schema";

// GET /api/menu
export function useMenu() {
  return useQuery({
    queryKey: [api.menu.list.path],
    queryFn: async () => {
      const res = await fetch(api.menu.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch menu");
      // Use Zod schema from routes for validation if strictly needed, 
      // but here we trust the backend response matches our contract for perf in list
      return await res.json() as MenuItem[];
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
