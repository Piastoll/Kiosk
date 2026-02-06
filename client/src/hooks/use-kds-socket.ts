import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useKDSSocket() {
  const queryClient = useQueryClient();
  const socketRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss://" : "ws://";
    const wsUrl = `${protocol}${window.location.host}/ws/kds`;

    const connect = () => {
      socketRef.current = new WebSocket(wsUrl);

      socketRef.current.onopen = () => {
        console.log("KDS WebSocket Connected");
      };

      socketRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === "order_created") {
            // Optimistically update or invalidate
            queryClient.invalidateQueries({ queryKey: [api.orders.list.path] });
            toast({
              title: "New Order Received",
              description: `Order #${message.order.orderNumber}`,
              className: "bg-primary text-primary-foreground border-none",
            });
          } else if (message.type === "order_updated") {
            queryClient.invalidateQueries({ queryKey: [api.orders.list.path] });
          }
        } catch (e) {
          console.error("Failed to parse websocket message", e);
        }
      };

      socketRef.current.onclose = () => {
        console.log("KDS WebSocket Disconnected. Reconnecting in 5s...");
        setTimeout(connect, 5000);
      };
    };

    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [queryClient, toast]);
}
