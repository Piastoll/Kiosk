# KIOSK Project - File Structure Guide

## 📁 Root Directory

```
Kiosk/
├── 📖 README.md                  # Main project documentation
├── 📖 QUICKSTART.md              # 5-minute quick start guide
├── 📖 MIGRATION_GUIDE.md         # TypeScript→Python migration details
├── 📖 DEPLOYMENT.md              # Production deployment guide
├── 📖 CONVERSION_SUMMARY.md      # Summary of what was converted
├── 📖 FRONTEND_SETUP.md          # Frontend configuration guide
│
├── 📁 backend/                   # Python/FastAPI Backend (NEW)
│   ├── 📖 README.md              # Backend API documentation
│   ├── requirements.txt          # Python dependencies
│   ├── .env.example              # Environment variables template
│   ├── .gitignore                # Git ignore rules
│   ├── Dockerfile                # Docker configuration
│   ├── wsgi.py                   # WSGI entry point
│   ├── entrypoint.py             # Docker entrypoint
│   ├── setup.sh                  # Setup script (Linux/Mac)
│   ├── setup.bat                 # Setup script (Windows)
│   │
│   └── 📁 app/                   # Application code
│       ├── __init__.py
│       ├── config.py             # Configuration management
│       ├── database.py           # Database setup
│       ├── main.py               # FastAPI app
│       │
│       ├── 📁 models/            # SQLAlchemy ORM Models
│       │   ├── __init__.py
│       │   ├── menu_item.py      # MenuItem model
│       │   ├── order.py          # Order model
│       │   └── order_item.py     # OrderItem model
│       │
│       ├── 📁 schemas/           # Pydantic Validation Schemas
│       │   ├── __init__.py
│       │   ├── menu_item.py      # MenuItem schemas
│       │   ├── order.py          # Order schemas
│       │   └── order_item.py     # OrderItem schemas
│       │
│       ├── 📁 routes/            # API Endpoints
│       │   ├── __init__.py
│       │   ├── menu.py           # Menu routes
│       │   ├── orders.py         # Order routes
│       │   └── websocket.py      # WebSocket endpoint
│       │
│       └── 📁 services/          # Business Logic
│           ├── __init__.py
│           ├── menu_service.py   # Menu operations
│           ├── order_service.py  # Order operations
│           └── websocket_manager.py # WebSocket management
│
├── 📁 client/                    # React Frontend (unchanged)
│   ├── 📖 requirements.md        # Frontend requirements & notes
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── components.json           # shadcn/ui config
│   │
│   ├── 📁 public/                # Static assets
│   │
│   └── 📁 src/
│       ├── App.tsx               # Main app component
│       ├── index.css             # Global styles
│       ├── main.tsx              # Entry point
│       │
│       ├── 📁 components/        # React Components
│       │   ├── cart-drawer.tsx   # Shopping cart
│       │   ├── menu-card.tsx     # Menu item card
│       │   │
│       │   └── 📁 ui/            # UI Component Library (shadcn/ui)
│       │       ├── accordion.tsx
│       │       ├── alert.tsx
│       │       ├── button.tsx
│       │       ├── card.tsx
│       │       ├── dialog.tsx
│       │       ├── input.tsx
│       │       └── ... (40+ more)
│       │
│       ├── 📁 hooks/             # React Hooks
│       │   ├── use-kds-socket.ts # WebSocket hook
│       │   ├── use-menu.ts       # Menu operations
│       │   ├── use-mobile.tsx    # Mobile detection
│       │   ├── use-orders.ts     # Order operations
│       │   └── use-toast.ts      # Toast notifications
│       │
│       ├── 📁 pages/             # Page Components
│       │   ├── kds.tsx           # Kitchen Display System
│       │   ├── pos.tsx           # Point of Sale
│       │   ├── receipt.tsx       # Receipt display
│       │   └── not-found.tsx     # 404 page
│       │
│       └── 📁 lib/               # Utilities
│           ├── queryClient.ts    # React Query setup
│           └── utils.ts          # Helper functions
│
├── 📁 shared/                    # Shared TypeScript Types (optional)
│   ├── routes.ts                 # API route definitions
│   └── schema.ts                 # Data type schemas
│
├── 📁 server/                    # Old TypeScript Backend (kept for reference)
│   ├── index.ts
│   ├── routes.ts
│   ├── storage.ts
│   ├── static.ts
│   ├── db.ts
│   └── vite.ts
│
├── 📁 script/                    # Build scripts
│   └── build.ts
│
├── docker-compose.yml            # Docker Compose configuration
├── package.json                  # Root package.json (workspace)
├── tsconfig.json                 # TypeScript configuration
├── drizzle.config.ts             # Drizzle ORM config (old)
└── .gitignore                    # Git ignore rules

```

## 🔑 Key Directories Explained

### `backend/` - Python FastAPI Backend
The complete backend rewrite in Python:
- **app/models/** - Database models (SQLAlchemy)
- **app/schemas/** - Request/response validation (Pydantic)
- **app/routes/** - API endpoints
- **app/services/** - Business logic
- Configuration and database setup files

### `client/` - React Frontend
Unchanged React application:
- **components/** - Reusable UI components
- **hooks/** - Custom React hooks for API calls
- **pages/** - Full page components
- **lib/** - Utility functions

### `shared/` - Shared Types
TypeScript types (optional to keep):
- Route definitions
- Data schemas

### `server/` - Old Backend
Original TypeScript/Express backend (kept for reference/rollback)

## 📖 Documentation Files

| File | Purpose |
|------|---------|
| README.md | Main project overview |
| QUICKSTART.md | 5-minute setup instructions |
| MIGRATION_GUIDE.md | Detailed migration information |
| DEPLOYMENT.md | Production deployment guide |
| CONVERSION_SUMMARY.md | What was converted summary |
| FRONTEND_SETUP.md | Frontend configuration |
| backend/README.md | Backend API documentation |
| client/requirements.md | Frontend requirements |

## 🚀 Quick Navigation

**Want to...**

- Start the app? → [QUICKSTART.md](QUICKSTART.md)
- Understand the migration? → [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md)
- Deploy to production? → [DEPLOYMENT.md](DEPLOYMENT.md)
- View API docs? → [backend/README.md](backend/README.md)
- Work on backend? → `backend/app/`
- Work on frontend? → `client/src/`
- See API docs? → http://localhost:8000/docs (when running)

## 📋 File Purposes

### Backend Files

**app/main.py**
- FastAPI application setup
- Middleware configuration
- Route registration
- Startup/shutdown events

**app/config.py**
- Environment variable management
- Application settings

**app/database.py**
- SQLAlchemy engine setup
- Session management
- Database dependency injection

**app/models/***
- SQLAlchemy ORM models
- Database table definitions
- Model relationships

**app/schemas/***
- Pydantic validation models
- Request/response schemas
- Type hints for API

**app/routes/***
- FastAPI routers
- Endpoint definitions
- Request handlers

**app/services/***
- Business logic
- Database queries
- External service calls

### Frontend Files

**pages/***
- Full-page components
- Route handlers
- Page-level logic

**components/***
- Reusable UI components
- shadcn/ui components
- Feature components

**hooks/***
- Custom React hooks
- API call hooks
- State management hooks

**App.tsx**
- Router configuration
- Provider setup
- Top-level component

## 🔄 Data Flow

```
Frontend (React)
    ↓
    API Calls (HTTP/REST)
    ↓
Backend (FastAPI)
    ↓
    Routes / Handlers
    ↓
    Services / Business Logic
    ↓
    Models / ORM
    ↓
Database (PostgreSQL)
```

WebSocket for Real-time:
```
Backend (FastAPI)
    ↕
WebSocket Manager
    ↕
Connected Clients (KDS)
```

## 📦 Important Files by Functionality

### Menu System
- Frontend: `client/src/hooks/use-menu.ts`
- Backend: `backend/app/routes/menu.py`
- Service: `backend/app/services/menu_service.py`
- Model: `backend/app/models/menu_item.py`

### Orders
- Frontend: `client/src/hooks/use-orders.ts`
- Backend: `backend/app/routes/orders.py`
- Service: `backend/app/services/order_service.py`
- Models: `backend/app/models/order.py`, `order_item.py`

### Real-time Updates
- Frontend: `client/src/hooks/use-kds-socket.ts`
- Backend: `backend/app/routes/websocket.py`
- Manager: `backend/app/services/websocket_manager.py`

## ✅ Checklist for Understanding the Project

- [ ] Read README.md for overview
- [ ] Follow QUICKSTART.md to get it running
- [ ] Check MIGRATION_GUIDE.md for conversion details
- [ ] Explore backend/app/ structure
- [ ] Explore client/src/ structure
- [ ] Test all endpoints in `/docs`
- [ ] View API docs at http://localhost:8000/docs
- [ ] Test WebSocket in KDS page

## 🆘 Need Help?

1. **Can't find a file?** Check this guide
2. **How does X work?** See the appropriate README
3. **API questions?** Check http://localhost:8000/docs
4. **Deployment?** See DEPLOYMENT.md
5. **Setup issues?** See QUICKSTART.md Troubleshooting

---

**Last Updated:** February 2026
**Version:** 2.0 (Python/FastAPI)
