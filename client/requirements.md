## Packages
framer-motion | Smooth animations for KDS cards and POS interactions
lucide-react | Beautiful icons for the interface
date-fns | Time formatting for order timestamps

## Notes
WebSocket connection required at /ws/kds for real-time order updates
POS creates orders via POST /api/orders
KDS updates status via PATCH /api/orders/:id/status
Receipt printing handled via browser print dialog
