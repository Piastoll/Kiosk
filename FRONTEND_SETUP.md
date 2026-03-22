"""Frontend API client configuration for Python backend.

This module shows how to configure the React frontend to work with the Python FastAPI backend.
The frontend code remains largely the same - only minimal configuration changes are needed.
"""

# Key Points:

# 1. API Base URL
# Update your frontend environment variable to point to the Python backend:
#    - Development: http://localhost:8000
#    - Production: https://your-api.example.com

# 2. VITE Configuration
# Update client/vite.config.ts proxy if needed:
#    server: {
#        proxy: {
#            '/api': {
#                target: 'http://localhost:8000',
#                changeOrigin: true,
#            },
#            '/ws': {
#                target: 'ws://localhost:8000',
#                ws: true,
#            }
#        }
#    }

# 3. WebSocket Connection
# The WebSocket endpoint remains the same: /ws/kds
# The frontend code doesn't need changes for this

# 4. API Endpoint Compatibility
# All API endpoints are compatible:
#    - GET /api/menu/list
#    - POST /api/menu/create
#    - GET /api/orders/list
#    - POST /api/orders/create
#    - PATCH /api/orders/{order_id}/status
#    - WS /ws/kds

# 5. Frontend Build
# No changes needed in the frontend React code itself!
# The API hooks and components work with both backends.

# Environment Variables to Add to client/.env.local
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
