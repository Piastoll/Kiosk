# Architecture Diagrams

## Overall System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interface                          │
│                   React Frontend (Port 5173)                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  POS Page    │  │  KDS Page    │  │ Receipt Page │      │
│  │  (Ordering)  │  │ (Kitchen)    │  │ (Printing)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                             │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┴────────────────┐
        │                                  │
        ├── HTTP/REST API (/api/*)        │
        ├── WebSocket (/ws/kds)           │
        │                                  │
        ▼                                  ▼
┌─────────────────────────────────────────────────────────────┐
│           FastAPI Backend (Port 8000) - Python             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │              API Routes                          │      │
│  │  ┌────────────────┐  ┌────────────────────┐     │      │
│  │  │ Menu Routes    │  │ Order Routes       │     │      │
│  │  │ /api/menu/*    │  │ /api/orders/*      │     │      │
│  │  └────────────────┘  └────────────────────┘     │      │
│  │  ┌──────────────────────────────────────┐       │      │
│  │  │ WebSocket Routes                     │       │      │
│  │  │ /ws/kds (Real-time KDS updates)      │       │      │
│  │  └──────────────────────────────────────┘       │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Business Logic Services                  │      │
│  │  ┌────────────────┐  ┌────────────────────┐     │      │
│  │  │ MenuService    │  │ OrderService       │     │      │
│  │  │                │  │                    │     │      │
│  │  │ - Get items    │  │ - Create order     │     │      │
│  │  │ - Create item  │  │ - Get orders       │     │      │
│  │  │ - Seed data    │  │ - Update status    │     │      │
│  │  └────────────────┘  └────────────────────┘     │      │
│  │  ┌──────────────────────────────────────┐       │      │
│  │  │ WebSocketManager                     │       │      │
│  │  │ - Connect clients                    │       │      │
│  │  │ - Broadcast messages                 │       │      │
│  │  │ - Handle disconnections              │       │      │
│  │  └──────────────────────────────────────┘       │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │      SQLAlchemy ORM Models                       │      │
│  │  ┌────────────────┐  ┌────────────────────┐     │      │
│  │  │ MenuItem Model │  │ Order Model        │     │      │
│  │  │                │  │                    │     │      │
│  │  │ id, name       │  │ id, order_number   │     │      │
│  │  │ price, cat.    │  │ status, total      │     │      │
│  │  └────────────────┘  │ created_at, items  │     │      │
│  │                      └────────────────────┘     │      │
│  │  ┌──────────────────────────────────────┐       │      │
│  │  │ OrderItem Model                      │       │      │
│  │  │ id, order_id, menu_item_id           │       │      │
│  │  │ name, quantity, price                │       │      │
│  │  └──────────────────────────────────────┘       │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ SQL Queries
                         │
                         ▼
        ┌────────────────────────────────────┐
        │   PostgreSQL Database (Port 5432)  │
        ├────────────────────────────────────┤
        │ Tables:                            │
        │  - menu_items                      │
        │  - orders                          │
        │  - order_items                     │
        │                                    │
        │ Relationships:                     │
        │  - Order → OrderItems (1:N)        │
        │  - OrderItem → MenuItem (N:1)      │
        └────────────────────────────────────┘
```

## Data Flow - Creating an Order

```
User Creates Order
        │
        ▼
React Frontend
    │
    ├─► Validates locally
    ├─► Collects items and total
    │
    └─► POST /api/orders/create
            │
            ▼
FastAPI Route Handler
    │
    ├─► Receives request
    ├─► Validates with Pydantic
    │
    └─► OrderService.create_order()
            │
            ├─► Generate order number
            ├─► Generate order ID
            │
            └─► Database Transaction
                    │
                    ├─► INSERT into orders table
                    ├─► INSERT into order_items table
                    │
                    └─► Commit
                            │
                            ▼
                    PostgreSQL Database
                            │
                            ├─► order_id = 42
                            ├─► order_number = #0042
                            │
                            └─► Returns created order
                            
            ├─► Return full order with items
            │
            └─► WebSocketManager.broadcast()
                    │
                    ├─► Create message: {"type": "order_created", ...}
                    ├─► Send to all connected KDS clients
                    │
                    └─► Each client updates display
```

## WebSocket Real-time Update Flow

```
Kitchen Display System (KDS Page)
        │
        ▼
Connect to WebSocket
    │
    ├─► new WebSocket('ws://localhost:8000/ws/kds')
    │
    └─► Connection established
            │
            ├─► Server adds to active connections
            │
            └─► Listens for messages
                    │
                    ▼
                Message received:
                    ├─► type: "order_created"
                    ├─► payload: {order details}
                    │
                    └─► React updates UI
                            │
                            ├─► Invalidate React Query cache
                            ├─► Refetch orders
                            ├─► Show toast notification
                            │
                            └─► Display new order on screen
```

## Database Schema Relationships

```
┌─────────────────────┐
│   menu_items        │
├─────────────────────┤
│ id (PK)             │
│ name                │
│ description         │
│ price               │
│ category            │
│ image_url           │
│ available           │
└─────────────────────┘
          ▲
          │
          │ Referenced by
          │ (menu_item_id)
          │
    ┌─────────────────────┐
    │   order_items       │
    ├─────────────────────┤
    │ id (PK)             │
    │ order_id (FK) ──────┐
    │ menu_item_id (FK) ──┤
    │ name                │     ┌──────────────────┐
    │ quantity            │     │ orders           │
    │ price               │     ├──────────────────┤
    └─────────────────────┘     │ id (PK)          │
                                │ order_number     │
                                │ status           │
                                │ total_amount     │
                                │ notes            │
                                │ created_at       │
                                └──────────────────┘
```

## API Request/Response Flow

```
Frontend Request
        │
        ▼
HTTP Request
├─ Method: POST
├─ Path: /api/orders/create
├─ Headers: Content-Type: application/json
└─ Body: {items: [...], totalAmount: 2500, notes: "..."}
        │
        ▼
FastAPI Server
├─ Route matching
├─ Middleware processing
├─ Request validation (Pydantic)
├─ Authentication/Authorization
│
└─ Handler Function
    ├─ Business logic (Service)
    ├─ Database operations (ORM)
    │
    └─ Response Generation
        │
        ▼
HTTP Response
├─ Status Code: 201 Created
├─ Headers: Content-Type: application/json
└─ Body: {id: 42, order_number: "#0042", items: [...], ...}
        │
        ▼
Frontend Receives Response
├─ Parse JSON
├─ Update state
├─ Re-render UI
└─ Show success message
```

## Deployment Architecture

```
Internet
    │
    ▼
┌─────────────────┐
│  Load Balancer  │
└────────┬────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌────────┐
│Instance│  │Instance│  ... (Auto-scaled)
│1       │  │2       │
├────────┤  ├────────┤
│FastAPI │  │FastAPI │
│App     │  │App     │
└────────┘  └────────┘
    │          │
    └────┬─────┘
         │
         ▼
    ┌──────────────┐
    │  PostgreSQL  │
    │  (Managed)   │
    └──────────────┘
```

## Technology Stack Layers

```
┌──────────────────────────────────────────────────┐
│                   User Browser                   │
│          (Chrome, Firefox, Safari, Edge)         │
└──────────────────────────────────────────────────┘
                        ▲
                        │
        ┌───────────────┴────────────────┐
        │                                 │
┌───────▼──────────────────┐   ┌─────────▼─────────┐
│   Frontend Layer         │   │   WebSocket       │
├──────────────────────────┤   ├───────────────────┤
│ React 18                 │   │ javascript WebAPI │
│ TypeScript               │   │ ws:// protocol    │
│ Vite (Dev Server)        │   │ Real-time comms   │
│ TailwindCSS              │   └───────────────────┘
│ Radix UI Components      │
└───────┬──────────────────┘
        │ HTTP REST Calls
        │
┌───────▼──────────────────────────────────┐
│        API Layer (FastAPI)                │
├───────────────────────────────────────────┤
│ Python 3.11+                              │
│ FastAPI Framework                         │
│ Uvicorn Server                            │
│ Request Validation (Pydantic)             │
│ CORS Middleware                           │
│ Error Handling                            │
└───────┬──────────────────────────────────┘
        │ SQL Queries
        │
┌───────▼──────────────────────────────────┐
│     Business Logic Layer                  │
├───────────────────────────────────────────┤
│ Services (MenuService, OrderService)      │
│ WebSocket Manager                         │
│ Validation Logic                          │
└───────┬──────────────────────────────────┘
        │ ORM Queries
        │
┌───────▼──────────────────────────────────┐
│       Data Layer (SQLAlchemy ORM)         │
├───────────────────────────────────────────┤
│ ORM Models                                │
│ Query Construction                        │
│ Relationships Management                  │
└───────┬──────────────────────────────────┘
        │ SQL Commands
        │
┌───────▼──────────────────────────────────┐
│    Database Layer (PostgreSQL)            │
├───────────────────────────────────────────┤
│ PostgreSQL 13+                            │
│ Tables:                                   │
│  - menu_items                             │
│  - orders                                 │
│  - order_items                            │
│ Indexes, Constraints, Transactions        │
└───────────────────────────────────────────┘
```

## Deployment Options Comparison

```
┌─────────────────────────────────────────────────────────┐
│                  Deployment Options                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Docker Compose          Traditional Server  Kubernetes │
│ ┌──────────────┐       ┌──────────────┐   ┌──────────┐ │
│ │ Frontend     │       │ Frontend     │   │Frontend  │ │
│ │ Nginx        │       │ Nginx        │   │Pod       │ │
│ ├──────────────┤       ├──────────────┤   ├──────────┤ │
│ │ Backend      │       │ Backend      │   │Backend   │ │
│ │ FastAPI      │       │ FastAPI      │   │Pod       │ │
│ │ (1 instance) │       │ (1-N         │   │(N replicas)
│ │              │       │ instances)   │   │          │ │
│ ├──────────────┤       ├──────────────┤   ├──────────┤ │
│ │ PostgreSQL   │       │ PostgreSQL   │   │ RDS/     │ │
│ │              │       │              │   │ PostgresOp
│ └──────────────┘       └──────────────┘   └──────────┘ │
│                                                         │
│ Setup: 1 command       Complex setup    Very complex  │
│ Scaling: Manual        Manual           Automatic     │
│ Cost: Low              Medium           Variable      │
│ Suitable for:          Small projects   Enterprise    │
│ - Development          - Production                    │
│ - Small hosting        - High traffic                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

**Note:** These diagrams represent the complete architecture of the converted KIOSK application. Each layer is modular and independently deployable.
