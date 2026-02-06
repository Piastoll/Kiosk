import { type MenuItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

interface MenuCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}

export function MenuCard({ item, onAdd }: MenuCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-border/50 flex flex-col h-full transition-all"
    >
      <div className="relative aspect-[4/3] bg-secondary/50 overflow-hidden">
        {item.imageUrl ? (
          <img 
            src={item.imageUrl} 
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-muted-foreground/30 font-bold text-4xl">
            {item.name.charAt(0)}
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full font-bold text-sm shadow-sm">
          ${(item.price / 100).toFixed(2)}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-lg leading-tight mb-2">{item.name}</h3>
        {item.description && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-1">
            {item.description}
          </p>
        )}
        
        <Button 
          className="w-full mt-auto rounded-xl font-semibold shadow-md shadow-primary/10 hover:shadow-primary/25"
          onClick={() => onAdd(item)}
          disabled={!item.available}
        >
          {item.available ? (
            <>
              <Plus className="mr-2 h-4 w-4" /> Add to Order
            </>
          ) : (
            "Sold Out"
          )}
        </Button>
      </div>
    </motion.div>
  );
}
