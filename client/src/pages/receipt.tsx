import { useOrder } from "@/hooks/use-orders";
import { useRoute } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { format } from "date-fns";

export default function ReceiptPage() {
  const [, params] = useRoute("/receipt/:id");
  const id = parseInt(params?.id || "0");
  const { data: order, isLoading } = useOrder(id);

  useEffect(() => {
    if (order) {
      document.title = `Receipt #${order.orderNumber}`;
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [order]);

  if (isLoading) return <div className="p-8 text-center font-mono">Generating receipt...</div>;
  if (!order) return <div className="p-8 text-center font-mono">Order not found</div>;

  return (
    <div className="min-h-screen bg-white text-black p-8 flex flex-col items-center">
      <div className="w-full max-w-[300px] font-mono text-sm leading-tight ticket-view">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2">RapidPOS</h1>
          <p>123 Tasty Lane</p>
          <p>Flavor Town, FT 12345</p>
          <p>(555) 123-4567</p>
        </div>

        <div className="border-b-2 border-dashed border-black pb-4 mb-4">
          <div className="flex justify-between font-bold text-lg mb-2">
            <span>ORDER</span>
            <span>{order.orderNumber}</span>
          </div>
          <div className="text-xs text-gray-600">
            {format(new Date(order.createdAt), "MM/dd/yyyy h:mm a")}
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-start">
              <span className="w-8 font-bold">{item.quantity}</span>
              <span className="flex-1">{item.name}</span>
              <span className="w-16 text-right">${((item.price * item.quantity) / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t-2 border-dashed border-black pt-4 mb-8">
          <div className="flex justify-between text-xl font-bold">
            <span>TOTAL</span>
            <span>${(order.totalAmount / 100).toFixed(2)}</span>
          </div>
        </div>

        <div className="text-center text-xs space-y-2 mb-8">
          <p>*** CUSTOMER COPY ***</p>
          <p>Thank you for dining with us!</p>
          <p>Please come again.</p>
        </div>
      </div>

      <div className="print:hidden fixed bottom-8 flex gap-4">
        <Button onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" /> Print Again
        </Button>
        <Button variant="outline" onClick={() => window.close()}>
          Close Window
        </Button>
      </div>
    </div>
  );
}
