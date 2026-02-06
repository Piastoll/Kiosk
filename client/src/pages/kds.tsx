import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useKDSSocket } from "@/hooks/use-kds-socket";
import { type Order, type OrderItem, type OrderStatus } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, CheckCircle, ChefHat, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

type OrderWithItems = Order & { items: OrderItem[] };

export default function KDSPage() {
  const { data: orders, isLoading } = useOrders();
  const { mutate: updateStatus } = useUpdateOrderStatus();
  
  // Enable real-time updates
  useKDSSocket();

  // Filter active orders
  const newOrders = orders?.filter(o => o.status === "new") || [];
  const inProgressOrders = orders?.filter(o => o.status === "in_progress") || [];
  const readyOrders = orders?.filter(o => o.status === "ready") || [];

  const handleStatusChange = (id: number, status: OrderStatus) => {
    updateStatus({ id, status });
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center text-2xl font-bold text-muted-foreground">Loading KDS...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
      {/* KDS Header */}
      <header className="bg-slate-950 border-b border-slate-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" className="text-slate-400 hover:text-white">
              <ArrowLeft className="mr-2 h-4 w-4" /> POS
            </Button>
          </Link>
          <h1 className="text-2xl font-black tracking-widest flex items-center gap-2">
            <ChefHat className="h-8 w-8 text-orange-500" />
            KITCHEN DISPLAY
          </h1>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
            NEW ({newOrders.length})
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]"></span>
            PREPPING ({inProgressOrders.length})
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
            READY ({readyOrders.length})
          </div>
        </div>
      </header>

      {/* Kanban Board */}
      <main className="flex-1 overflow-x-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
        <StatusColumn 
          title="New Orders" 
          color="bg-blue-500/10 border-blue-500/20"
          titleColor="text-blue-400"
          orders={newOrders} 
          onAction={(id) => handleStatusChange(id, "in_progress")}
          actionLabel="Start Prep"
          actionVariant="default"
        />
        
        <StatusColumn 
          title="In Progress" 
          color="bg-orange-500/10 border-orange-500/20"
          titleColor="text-orange-400"
          orders={inProgressOrders} 
          onAction={(id) => handleStatusChange(id, "ready")}
          actionLabel="Mark Ready"
          actionVariant="secondary"
        />
        
        <StatusColumn 
          title="Ready to Serve" 
          color="bg-green-500/10 border-green-500/20"
          titleColor="text-green-400"
          orders={readyOrders} 
          onAction={(id) => handleStatusChange(id, "completed")}
          actionLabel="Complete"
          actionVariant="outline"
        />
      </main>
    </div>
  );
}

function StatusColumn({ 
  title, 
  orders, 
  color, 
  titleColor,
  onAction, 
  actionLabel, 
  actionVariant 
}: { 
  title: string, 
  orders: OrderWithItems[], 
  color: string,
  titleColor: string,
  onAction: (id: number) => void,
  actionLabel: string,
  actionVariant: "default" | "secondary" | "outline" | "destructive" | "ghost" | "link"
}) {
  return (
    <div className={`flex flex-col h-full rounded-2xl border ${color} p-4 backdrop-blur-sm`}>
      <h2 className={`text-xl font-black mb-4 uppercase tracking-wider ${titleColor}`}>{title}</h2>
      
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4 pb-4">
          <AnimatePresence>
            {orders.map((order) => (
              <OrderCard 
                key={order.id} 
                order={order} 
                onAction={() => onAction(order.id)} 
                actionLabel={actionLabel}
                variant={actionVariant}
              />
            ))}
          </AnimatePresence>
          {orders.length === 0 && (
            <div className="text-center py-10 opacity-30 font-mono">NO ORDERS</div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function OrderCard({ 
  order, 
  onAction, 
  actionLabel,
  variant
}: { 
  order: OrderWithItems, 
  onAction: () => void, 
  actionLabel: string,
  variant: any
}) {
  const isPriority = (Date.now() - new Date(order.createdAt).getTime()) > 1000 * 60 * 15; // 15 mins old

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`border-0 shadow-lg bg-slate-800 text-slate-100 ${isPriority ? 'ring-2 ring-red-500/50' : ''}`}>
        <CardHeader className="pb-3 border-b border-slate-700/50 flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-2xl font-mono font-bold text-white">
              {order.orderNumber}
            </CardTitle>
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1 font-mono">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
            </div>
          </div>
          {isPriority && (
            <Badge variant="destructive" className="animate-pulse">LATE</Badge>
          )}
        </CardHeader>
        
        <CardContent className="pt-4 space-y-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-start text-sm">
              <span className="font-bold text-slate-200 mr-2 bg-slate-700 px-2 rounded-md min-w-[24px] text-center">
                {item.quantity}
              </span>
              <span className="flex-1 font-medium text-slate-300 leading-snug">
                {item.name}
              </span>
            </div>
          ))}
          
          {order.notes && (
            <div className="mt-4 p-2 bg-yellow-500/10 text-yellow-200 border border-yellow-500/20 rounded text-xs italic">
              Note: {order.notes}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="pt-2">
          <Button 
            className="w-full font-bold uppercase tracking-wider h-12 text-sm" 
            variant={variant === 'default' ? 'default' : variant}
            onClick={onAction}
            // Custom styling based on variant for KDS context
            style={variant === 'default' ? { backgroundColor: 'var(--primary)', color: 'white' } : {}}
          >
            {actionLabel}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
