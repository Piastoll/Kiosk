"""Main FastAPI application."""

import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from app.config import settings
from app.database import engine, Base
from app.models import MenuItem, Order, OrderItem
from app.routes import menu_router, orders_router, websocket_router
from app.services.menu_service import MenuService
from app.database import SessionLocal

# Configure logging
logging.basicConfig(level=settings.log_level)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup
    logger.info("Starting up application...")
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified")
    
    # Seed menu if empty
    db = SessionLocal()
    try:
        MenuService.seed_menu_items(db)
        logger.info("Menu items seeded")
    finally:
        db.close()
    
    yield
    
    # Shutdown
    logger.info("Shutting down application...")


# Create FastAPI app
app = FastAPI(
    title="KIOSK API",
    description="Point of Sale and Kitchen Display System API",
    version="1.0.0",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add trusted host middleware
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])

# Mount static files for images
# Try multiple possible paths
pics_candidates = [
    os.path.join(os.path.dirname(__file__), "..", "pics"),  # relative
    "/app/pics",  # docker absolute
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "pics"))  # absolute
]

pics_path = None
for path in pics_candidates:
    if os.path.exists(path) and os.path.isdir(path):
        pics_path = path
        logger.info(f"Found pics directory at: {pics_path}")
        break

if pics_path:
    app.mount("/pics", StaticFiles(directory=pics_path), name="pics")
    logger.info("Static files mounted at /pics")
else:
    logger.warning(f"Could not find pics directory. Tried: {pics_candidates}")

# Include routers
app.include_router(menu_router)
app.include_router(orders_router)
app.include_router(websocket_router)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "environment": settings.environment}


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": "KIOSK API",
        "version": "1.0.0",
        "docs": "/docs"
    }


# Logging middleware
@app.middleware("http")
async def log_requests(request, call_next):
    """Log all HTTP requests."""
    import time
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(
        f"{request.method} {request.url.path} {response.status_code} "
        f"in {process_time*1000:.2f}ms"
    )
    
    return response


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )
