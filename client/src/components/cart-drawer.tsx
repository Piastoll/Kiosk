import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";
import { useCreateOrder } from "@/hooks/use-orders";
import { useToast } from "@/hooks/use-toast";
import type { MenuItem } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

export interface CartItem extends MenuItem {
  quantity: number;
}

interface CartDrawerProps {
  cart: CartItem[];
  updateQuantity: (id: number, delta: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
}

export function CartDrawer({ cart, updateQuantity, removeFromCart, clearCart }: CartDrawerProps) {
  const [open, setOpen] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null);
  
  const { mutate: createOrder, isPending } = useCreateOrder();
  const { toast } = useToast();

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;

    createOrder({
      items: cart.map(item => ({
        menuItemId: item.id,
        quantity: item.quantity,
        price: item.price,
        name: item.name
      })),
      totalAmount: total,
    }, {
      onSuccess: (order) => {
        setSuccessOrderId(order.id); // Triggers success dialog
        setOpen(false);
        clearCart();
        toast({ title: "Order Placed Successfully", variant: "default" });
      },
      onError: (error) => {
        toast({ title: "Failed to place order", description: error.message, variant: "destructive" });
      }
    });
  };

  const handlePrintReceipt = () => {
    if (successOrderId) {
      // Use window.open to open print view in new window/tab for auto-print
      const printWindow = window.open(`/receipt/${successOrderId}`, '_blank');
      setSuccessOrderId(null);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button size="lg" className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-2xl hover:scale-105 transition-transform z-50">
            <div className="relative">
              <ShoppingCart className="h-8 w-8" />
              {itemCount > 0 && (
                <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-background">
                  {itemCount}
                </span>
              )}
            </div>
          </Button>
        </SheetTrigger>
        <SheetContent className="flex flex-col w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Current Order</SheetTitle>
          </SheetHeader>
          
          <ScrollArea className="flex-1 -mx-6 px-6 my-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mb-4 opacity-20" />
                <p>Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{item.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        ${(item.price / 100).toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-md hover:bg-background"
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-4 text-center text-sm font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-md hover:bg-background"
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="font-bold text-primary tabular-nums">
                        ${((item.price * item.quantity) / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="space-y-4 pt-4 bg-background">
            <Separator />
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total</span>
              <span>${(total / 100).toFixed(2)}</span>
            </div>
            <SheetFooter>
              <Button 
                className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" 
                onClick={handleCheckout}
                disabled={cart.length === 0 || isPending}
              >
                {isPending ? "Processing..." : "Pay & Place Order"}
              </Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>

      {/* Success Dialog */}
      <Dialog open={!!successOrderId} onOpenChange={(open) => !open && setSuccessOrderId(null)}>
        <DialogContent className="sm:max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl text-center text-green-600">Order Confirmed!</DialogTitle>
            <DialogDescription className="text-center pt-2">
              Order has been sent to the kitchen.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 flex justify-center">
             <div className="bg-green-100 p-4 rounded-full">
               <ShoppingCart className="h-10 w-10 text-green-600" />
             </div>
          </div>
          <DialogFooter className="flex-col sm:justify-center gap-2">
            <Button onClick={handlePrintReceipt} className="w-full" size="lg">
              Print Receipt
            </Button>
            <Button variant="outline" onClick={() => setSuccessOrderId(null)} className="w-full">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
