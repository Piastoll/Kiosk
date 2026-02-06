import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import PosPage from "@/pages/pos";
import KDSPage from "@/pages/kds";
import ReceiptPage from "@/pages/receipt";

function Router() {
  return (
    <Switch>
      <Route path="/" component={PosPage} />
      <Route path="/kds" component={KDSPage} />
      <Route path="/receipt/:id" component={ReceiptPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
