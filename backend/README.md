# Python FastAPI Backend

This is the Python/FastAPI backend for the KIOSK application, replacing the original Node.js/TypeScript server.

## Features

- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: ORM for database operations
- **PostgreSQL**: Production-ready database
- **WebSocket**: Real-time updates for KDS (Kitchen Display System)
- **Pydantic**: Data validation and serialization
- **CORS**: Cross-Origin Resource Sharing enabled for frontend

## Project Structure

```
backend/
├── app/
│   ├── models/           # SQLAlchemy ORM models
│   ├── schemas/          # Pydantic request/response schemas
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── config.py         # Configuration management
│   ├── database.py       # Database setup and session management
│   └── main.py           # FastAPI app initialization
├── requirements.txt      # Python dependencies
├── .env.example          # Environment variables template
└── README.md            # This file
```

## Installation

### Prerequisites

- Python 3.9+
- PostgreSQL 12+
- pip or conda

### Setup

1. Create and activate a virtual environment:

```bash
# Using venv
python -m venv venv
.\venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Configure environment variables:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Create database and tables:

```bash
# The tables are automatically created on first run
# Just ensure your PostgreSQL is running and DATABASE_URL is correct
```

## Running the Application

### Development

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`
- Interactive API explorer: `http://localhost:8000/redoc`

### Production

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### Menu
- `GET /api/menu/list` - Get all menu items
- `POST /api/menu/create` - Create a new menu item

### Orders
- `GET /api/orders/list` - Get all orders
- `GET /api/orders/{order_id}` - Get specific order
- `POST /api/orders/create` - Create new order
- `PATCH /api/orders/{order_id}/status` - Update order status

### WebSocket
- `WS /ws/kds` - WebSocket connection for real-time KDS updates

## Database Models

### MenuItem
- id (Integer, Primary Key)
- name (String)
- description (Text, Optional)
- price (Integer - in cents)
- category (String)
- image_url (String, Optional)
- available (Boolean)

### Order
- id (Integer, Primary Key)
- order_number (String, Unique)
- status (String - new, in_progress, ready, completed)
- total_amount (Integer - in cents)
- notes (Text, Optional)
- created_at (DateTime)
- items (Relationship)

### OrderItem
- id (Integer, Primary Key)
- order_id (Integer, Foreign Key)
- menu_item_id (Integer, Foreign Key)
- name (String)
- quantity (Integer)
- price (Integer - in cents)

## Frontend Integration

The React frontend requires minimal changes:
1. The API routes remain the same
2. The WebSocket endpoint remains at `/ws/kds`
3. Update the API base URL in frontend config if needed

Frontend environment variables:
```
VITE_API_URL=http://localhost:8000
```

## Database Connection String

For PostgreSQL:
```
postgresql://username:password@host:port/database_name
```

For SQLite (development):
```
sqlite:///./kiosk.db
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database exists and user has permissions

### WebSocket Connection Failed
- Ensure the frontend connects to the correct WebSocket URL
- Check CORS settings if frontend is on different origin

### Import Errors
- Reinstall dependencies: `pip install -r requirements.txt --force-reinstall`
- Clear Python cache: `find . -type d -name __pycache__ -exec rm -r {} +`

## Development Tools

### Code Formatting
```bash
black app/
```

### Linting
```bash
flake8 app/
```

### Type Checking
```bash
mypy app/
```

### Testing
```bash
pytest
```

## Deployment

### Docker

Create a `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t kiosk-api .
docker run -p 8000:8000 -e DATABASE_URL=postgresql://... kiosk-api
```

### Heroku

1. Create `Procfile`:
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

2. Deploy:
```bash
heroku create your-app-name
heroku config:set DATABASE_URL=your_postgres_url
git push heroku main
```

## License

MIT

## Support

For issues or questions, refer to the main project documentation or FastAPI docs at https://fastapi.tiangolo.com/
