# Production Deployment Guide

Complete guide for deploying the KIOSK application to production.

## Deployment Options

### Option 1: Traditional Server (Recommended for Most)

#### Prerequisites
- Ubuntu 20.04+ or similar Linux distro
- Python 3.11+
- PostgreSQL 13+
- Nginx as reverse proxy
- Systemd for process management

#### Step 1: Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y python3.11 python3.11-venv postgresql postgresql-contrib nginx curl

# Create app user
sudo useradd -m -s /bin/bash kiosk
sudo su - kiosk
```

#### Step 2: Deploy Application

```bash
# Clone or copy your repository
git clone <your-repo> kiosk-app
cd kiosk-app

# Setup backend
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create .env
cat > .env << EOF
DATABASE_URL=postgresql://kiosk_user:secure_password@localhost:5432/kiosk_db
ENVIRONMENT=production
DEBUG=False
LOG_LEVEL=INFO
EOF

# Setup frontend
cd ../client
npm install
npm run build

# Setup database
cd ..
createdb kiosk_db
createuser kiosk_user --password
psql kiosk_db -c "GRANT ALL PRIVILEGES ON DATABASE kiosk_db TO kiosk_user;"
```

#### Step 3: Nginx Configuration

```bash
# Create Nginx config
sudo tee /etc/nginx/sites-available/kiosk > /dev/null << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Backend API proxy
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket
    location /ws {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Frontend
    location / {
        root /home/kiosk/kiosk-app/client/dist;
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/kiosk /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 4: Systemd Service

```bash
# Create service file for backend
sudo tee /etc/systemd/system/kiosk-api.service > /dev/null << 'EOF'
[Unit]
Description=KIOSK FastAPI Backend
After=network.target postgresql.service

[Service]
Type=notify
User=kiosk
WorkingDirectory=/home/kiosk/kiosk-app/backend
Environment="PATH=/home/kiosk/kiosk-app/backend/venv/bin"
ExecStart=/home/kiosk/kiosk-app/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable kiosk-api
sudo systemctl start kiosk-api
```

#### Step 5: SSL Certificate (Let's Encrypt)

```bash
# Install certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Auto-renewal is automatic
sudo systemctl enable certbot.timer
```

### Option 2: Docker Deployment

#### Prerequisites
- Docker & Docker Compose installed
- Docker Hub account (for image hosting)

#### Setup

```bash
# Build images
docker-compose build

# Create .env
cat > .env << EOF
DATABASE_URL=postgresql://kiosk_user:secure_password@kiosk-postgres:5432/kiosk_db
ENVIRONMENT=production
DEBUG=False
EOF

# Run with production config
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Check status
docker-compose ps
```

#### Production Compose File (docker-compose.prod.yml)

```yaml
version: '3.8'

services:
  postgres:
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  kiosk-api:
    restart: always
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
    environment:
      - ENVIRONMENT=production
      - DEBUG=false

  kiosk-web:
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certs:/etc/nginx/certs:ro
    depends_on:
      - kiosk-api
      - kiosk-web

volumes:
  postgres_data:
```

### Option 3: Cloud Platforms

#### Heroku

```bash
# Create Procfile
cat > Procfile << EOF
web: gunicorn app.main:app --workers 4 --bind 0.0.0.0:\$PORT
EOF

# Deploy
heroku create your-app-name
heroku addons:create heroku-postgresql:standard-0
git push heroku main
heroku open
```

#### AWS (EC2 + RDS)

1. Create EC2 instance (Ubuntu 20.04)
2. Create RDS PostgreSQL database
3. Follow "Traditional Server" setup above
4. Use RDS endpoint for DATABASE_URL

#### DigitalOcean App Platform

1. Connect GitHub repository
2. Set build command: `pip install -r backend/requirements.txt && npm install && npm run build`
3. Set run command: `uvicorn app.main:app --host 0.0.0.0 --port 8080`
4. Add PostgreSQL database from marketplace
5. Set environment variables
6. Deploy

### Option 4: Kubernetes

```yaml
# kiosk-api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kiosk-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: kiosk-api
  template:
    metadata:
      labels:
        app: kiosk-api
    spec:
      containers:
      - name: kiosk-api
        image: your-registry/kiosk-api:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: kiosk-secrets
              key: database-url
---
apiVersion: v1
kind: Service
metadata:
  name: kiosk-api
spec:
  selector:
    app: kiosk-api
  ports:
  - protocol: TCP
    port: 8000
    targetPort: 8000
  type: LoadBalancer
```

## Production Checklist

- [ ] Use strong database passwords
- [ ] Set `DEBUG=False` in production
- [ ] Use SSL/TLS certificates
- [ ] Set up automatic backups
- [ ] Configure logging and monitoring
- [ ] Use environment variables for secrets
- [ ] Enable CORS only for your domain
- [ ] Set up rate limiting
- [ ] Monitor application performance
- [ ] Set up error alerting
- [ ] Test disaster recovery
- [ ] Document deployment process

## Monitoring & Logging

### Backend Logs
```bash
# Systemd
sudo journalctl -u kiosk-api -f

# Docker
docker-compose logs -f kiosk-api
```

### Database Backup
```bash
# Automated daily backup
0 2 * * * pg_dump -U kiosk_user kiosk_db | gzip > /backups/kiosk_$(date +\%Y\%m\%d).sql.gz
```

### Application Monitoring
```bash
# Install monitoring tool
pip install prometheus-client

# Update app/main.py to export metrics
from prometheus_client import Counter

request_count = Counter('kiosk_requests_total', 'Total requests')
```

## Performance Tuning

### Database
```sql
-- Add indexes for common queries
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_menu_items_category ON menu_items(category);
```

### Application
```python
# Use connection pooling
pool_size = 20
max_overflow = 10
pool_pre_ping = True
```

### Nginx
```nginx
# Enable compression
gzip on;
gzip_types text/plain text/css application/json;
gzip_min_length 1000;

# Cache static files
location ~* \.(js|css|png|jpg|jpeg|gif|ico)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## Maintenance

### Updates
```bash
# Update Python dependencies
pip install --upgrade -r requirements.txt

# Update system
sudo apt update && sudo apt upgrade

# Update Docker images
docker-compose pull
docker-compose up -d
```

### Cleanup
```bash
# Remove old Docker images
docker image prune -a

# Clean PostgreSQL logs
pg_dump -U kiosk_user kiosk_db | gzip > backup.sql.gz
```

## Troubleshooting

### Connection Refused
```bash
# Check if backend is running
curl http://localhost:8000/health

# Check logs
sudo journalctl -u kiosk-api -n 50
```

### High Memory Usage
```bash
# Check memory
free -h

# Reduce worker count
uvicorn app.main:app --workers 2
```

### Database Locked
```bash
# Check connections
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"

# Kill idle connections
sudo -u postgres psql -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle' AND query_start < now() - interval '10 minutes';"
```

## Cost Estimation (Monthly)

### Minimal Setup
- VPS: $5-10/month
- Database: $15-25/month
- Backup: $5-10/month
- **Total: $25-45/month**

### Production Setup
- VPS (2CPU, 4GB): $20-40/month
- Managed Database: $50-100/month
- CDN: $10-20/month
- Monitoring: $20-50/month
- **Total: $100-210/month**

## Security Hardening

```bash
# Firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Fail2ban (prevent brute force)
sudo apt install fail2ban
sudo systemctl enable fail2ban

# SELinux (if using)
sudo semanage fcontext -a -t httpd_var_lib_t "/home/kiosk(/.*)?"
```

## Support

For deployment-specific issues, consult:
- Platform documentation
- FastAPI deployment guide: https://fastapi.tiangolo.com/deployment/
- PostgreSQL backup guide: https://www.postgresql.org/docs/current/backup.html

## Questions?

Check the platform-specific documentation or community forums for your chosen deployment method.
