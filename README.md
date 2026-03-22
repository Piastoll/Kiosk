# KIOSK - Point of Sale & Kitchen Display System

A modern, full-stack web application for managing restaurant orders with real-time kitchen updates. Now powered by **Python/FastAPI** backend with **React** frontend.

## 🎯 Features

### Point of Sale (POS)
- 📱 Intuitive menu browsing
- 🛒 Shopping cart management
- 💳 Order placement
- 🧾 Receipt printing

### Kitchen Display System (KDS)
- 📊 Real-time order display
- 🔄 Order status management
- 📢 New order notifications
- ⏱️ Order tracking

### Admin Features
- 📋 Menu management
- 📈 Order history
- 🔍 Order details
- 📊 Analytics-ready data structure

## 🏗️ Architecture

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Radix UI** - Component library
- **React Query** - Data fetching
- **Wouter** - Routing
- **WebSocket** - Real-time updates

### Backend
- **FastAPI** - Python web framework
- **SQLAlchemy** - ORM
- **Pydantic** - Data validation
- **PostgreSQL** - Database
- **WebSocket** - Real-time communication

## 📋 Project Structure

```
Kiosk/
├── 📁 client/                    # React Frontend
│   ├── src/
│   │   ├── components/          # UI Components
│   │   ├── pages/               # Page components
│   │   ├── hooks/               # Custom hooks
│   │   ├── lib/                 # Utilities
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── 📁 backend/                   # Python FastAPI Backend
│   ├── app/
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routes/              # API endpoints
│   │   ├── services/            # Business logic
│   │   ├── main.py              # FastAPI app
│   │   └── database.py          # DB setup
│   ├── requirements.txt
│   └── .env.example
│
├── 📁 shared/                    # Shared types (TypeScript)
│   ├── routes.ts
│   └── schema.ts
│
├── 📄 docker-compose.yml         # Docker setup
├── 📄 QUICKSTART.md              # 5-minute setup
├── 📄 MIGRATION_GUIDE.md         # TS→Python migration
├── 📄 DEPLOYMENT.md              # Production deployment
└── 📄 README.md                  # This file
```

## 🚀 Quick Start

### Option 1: Docker (Easiest)

```bash
# Start all services with one command
docker-compose up --build

# Access:
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your database details
uvicorn app.main:app --reload
```

#### Frontend Setup (new terminal)
```bash
cd client
npm install
npm run dev
```

#### Open Browser
Visit: **http://localhost:5173**

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [QUICKSTART.md](QUICKSTART.md) | 5-minute setup guide |
| [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) | TypeScript→Python migration details |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment guide |
| [backend/README.md](backend/README.md) | Backend API documentation |
| [client/requirements.md](client/requirements.md) | Frontend requirements & notes |

## 🔗 API Endpoints

### Menu Management
```
GET  /api/menu/list        - Get all menu items
POST /api/menu/create      - Create new menu item
```

### Order Management
```
POST /api/orders/create              - Create new order
GET  /api/orders/list                - Get all orders
GET  /api/orders/{order_id}          - Get order details
PATCH /api/orders/{order_id}/status  - Update order status
```

### Real-time Updates
```
WS /ws/kds                 - WebSocket for KDS real-time updates
```

### Health & Info
```
GET /health                - Health check
GET /                      - API info
GET /docs                  - Interactive API documentation (Swagger)
GET /redoc                 - Alternative API documentation (ReDoc)
```

## 🗄️ Database Schema

### MenuItem
```sql
CREATE TABLE menu_items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  category VARCHAR(100) NOT NULL,
  image_url VARCHAR(500),
  available BOOLEAN DEFAULT TRUE
);
```

### Order
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'new',
  total_amount INTEGER NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### OrderItem
```sql
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
  name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL
);
```

## 📱 Pages

### `/` - Point of Sale
- Browse menu by category
- Add items to cart
- Review order
- Checkout

### `/kds` - Kitchen Display System
- Real-time order queue
- Status updates (new → in_progress → ready → completed)
- Order details and items
- Audio/visual notifications

### `/receipt/:id` - Receipt Display
- Printable receipt
- Order details
- Payment info
- Browser print dialog support

### `/404` - Not Found
- Friendly 404 page

## 🔄 Real-time Communication

The KDS uses WebSocket for real-time updates:

```javascript
// Connect to KDS
const ws = new WebSocket('ws://localhost:8000/ws/kds');

ws.onmessage = (event) => {
  const { type, payload } = JSON.parse(event.data);
  
  if (type === 'order_created') {
    // New order received
  } else if (type === 'order_updated') {
    // Order status changed
  }
};
```

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Vite, TailwindCSS |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL |
| Real-time | WebSocket |
| Deployment | Docker, Docker Compose |
| Package Manager | npm (frontend), pip (backend) |

## 📊 Order Status Flow

```
new → in_progress → ready → completed
  ↑
  └─ New order placed
       ↓
     Kitchen sees order
       ↓
   Mark in progress
       ↓
    Order ready
       ↓
   Customer pickup
       ↓
   Mark completed
```

## 🔐 Security Features

- ✅ CORS configured
- ✅ Input validation with Pydantic
- ✅ SQL injection prevention via ORM
- ✅ XSS protection in React
- ✅ Environment variable management
- ✅ SSL/TLS support (production)

## 🚀 Deployment

### Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Traditional Server
See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- Nginx reverse proxy setup
- Systemd service configuration
- SSL/TLS with Let's Encrypt
- Database backups
- Monitoring setup

### Cloud Platforms
- Heroku
- AWS EC2 + RDS
- DigitalOcean App Platform
- Kubernetes

Detailed instructions in [DEPLOYMENT.md](DEPLOYMENT.md).

## 📦 Installation & Dependencies

### Backend
```bash
pip install -r backend/requirements.txt
```

Key packages:
- fastapi==0.104.1
- sqlalchemy==2.0.23
- psycopg2-binary==2.9.9
- pydantic==2.5.0
- websockets==12.0

### Frontend
```bash
npm install
```

Key packages:
- react@18
- typescript@5
- vite@4
- tailwindcss@3
- @tanstack/react-query@5

## 🔧 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@localhost:5432/kiosk_db
ENVIRONMENT=development
DEBUG=True
LOG_LEVEL=INFO
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:8000
```

## 📊 Performance

- Fast data fetching with React Query
- Real-time updates via WebSocket
- Optimized database queries with indexes
- Server-side pagination ready
- Caching strategies implemented

## 🧪 Testing

### Backend
```bash
cd backend
pytest
```

### Frontend
```bash
cd client
npm test
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check dependencies
pip install -r requirements.txt --force-reinstall

# Check database connection
psql $DATABASE_URL
```

### Frontend can't connect
- Ensure backend is running at `http://localhost:8000`
- Check `VITE_API_URL` environment variable
- Check browser console for errors

### WebSocket connection fails
- Verify backend at `http://localhost:8000`
- Check `/ws/kds` endpoint is accessible
- Verify CORS settings

See [QUICKSTART.md](QUICKSTART.md) for more troubleshooting.

## 📝 Development

### Code Quality
```bash
# Backend
flake8 backend/app/
black backend/app/
mypy backend/app/

# Frontend
npm run lint
npm run format
```

### Git Workflow
```bash
git checkout -b feature/your-feature
# Make changes
git add .
git commit -m "feat: your feature"
git push origin feature/your-feature
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file

## 👨‍💻 Support

For issues or questions:
1. Check [QUICKSTART.md](QUICKSTART.md) first
2. Review [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) for backend migration details
3. See [backend/README.md](backend/README.md) for API documentation
4. Visit FastAPI docs at `http://localhost:8000/docs` (when running)

## 🎉 What's New in Python Version

✅ **FastAPI** - Faster, more pythonic, better async support
✅ **SQLAlchemy 2.0** - More powerful ORM with better performance
✅ **Pydantic v2** - Improved validation and serialization
✅ **Auto-generated API docs** - Interactive Swagger/OpenAPI
✅ **Better logging** - Python's comprehensive logging framework
✅ **Easier deployment** - Standard Python deployment tools
✅ **Rich ecosystem** - Access to Python's massive library ecosystem

## 📞 Contact

For questions or support, reach out through:
- GitHub Issues
- Email: [contact info]
- Discord: [server link]

---

**Made with ❤️ for restaurant operations**

Built with Python 🐍 and React ⚛️
