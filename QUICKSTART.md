# Quick Start Guide - KIOSK Python Backend

Get the KIOSK application running with Python backend in 5 minutes!

## Prerequisites

- Python 3.9+ installed
- PostgreSQL 12+ running
- Node.js 16+ (for frontend)

## Quick Setup

### 1️⃣ Backend Setup (Python)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (choose based on your OS)
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure database
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Start backend
uvicorn app.main:app --reload
```

**Backend running at:** http://localhost:8000
**API Documentation:** http://localhost:8000/docs

### 2️⃣ Frontend Setup (React)

In a new terminal:

```bash
# Navigate to client
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend running at:** http://localhost:5173

### 3️⃣ Open Your Browser

Visit: **http://localhost:5173**

## Using Docker Compose (Alternative)

One command to run everything:

```bash
# From root directory
docker-compose up --build

# Access:
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/kiosk_db
ENVIRONMENT=development
DEBUG=True
LOG_LEVEL=INFO
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:8000
```

## Database Setup

### Option 1: Manual PostgreSQL

```bash
# Create database
createdb kiosk_db

# Create user
createuser kiosk_user --password

# Grant privileges
psql kiosk_db -c "GRANT ALL PRIVILEGES ON DATABASE kiosk_db TO kiosk_user;"
```

### Option 2: Docker PostgreSQL

```bash
docker run --name kiosk-postgres \
  -e POSTGRES_DB=kiosk_db \
  -e POSTGRES_USER=kiosk_user \
  -e POSTGRES_PASSWORD=kiosk_password \
  -p 5432:5432 \
  -d postgres:15-alpine
```

## Common Commands

### Backend
```bash
# Install a package
pip install package-name

# Run linter
flake8 app/

# Format code
black app/

# Type checking
mypy app/

# Run tests
pytest
```

### Frontend
```bash
# Add a package
npm install package-name

# Build for production
npm run build

# Run tests
npm test

# Preview production build
npm run preview
```

## Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is in use
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows

# Kill the process if needed
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### Database connection error
```bash
# Test connection
psql postgresql://user:password@localhost:5432/kiosk_db

# Check PostgreSQL is running
pg_isready
```

### Frontend can't reach backend
- Check backend is running at `http://localhost:8000`
- Check `VITE_API_URL` in frontend `.env.local`
- Check browser console for CORS errors

## API Endpoints

```
GET  /api/menu/list          - Get all menu items
POST /api/menu/create        - Create menu item
GET  /api/orders/list        - Get all orders
POST /api/orders/create      - Create order
GET  /api/orders/{id}        - Get order details
PATCH /api/orders/{id}/status - Update order status
WS   /ws/kds                 - WebSocket for real-time updates
```

## Testing the System

1. **Create an order**: Go to POS page and add items
2. **View KDS**: Open `/kds` page in another window
3. **See real-time updates**: Orders appear instantly on KDS
4. **Update status**: Change order status, see it update on POS
5. **Print receipt**: Print order from receipt page

## Next Steps

- Read `backend/README.md` for detailed backend docs
- Read `MIGRATION_GUIDE.md` for TypeScript→Python migration details
- Read `DEPLOYMENT.md` for production deployment

## Support

Check the appropriate README:
- Backend: `backend/README.md`
- Frontend: `client/requirements.md`
- Deployment: `DEPLOYMENT.md`

## Key Features

✅ Point of Sale (POS) system
✅ Kitchen Display System (KDS)
✅ Real-time WebSocket updates
✅ Order management
✅ Receipt printing
✅ Menu management
✅ PostgreSQL database
✅ Responsive UI
✅ Docker support

Happy ordering! 🍔
