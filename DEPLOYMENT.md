# Deployment Guide

This guide explains how to deploy the Transfer UI application using Docker.

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)
- Backend API service running and accessible

## Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Set the backend URL** (if different from default):
   ```bash
   export BACKEND_URL=http://your-backend-host:8080
   ```

2. **Build and run**:
   ```bash
   docker-compose up -d
   ```

3. **Access the application**:
   Open your browser and navigate to `http://localhost`

### Option 2: Using Docker directly

1. **Build the Docker image**:
   ```bash
   docker build -t transfer-ui:latest .
   ```

2. **Run the container**:
   ```bash
   docker run -d \
     --name transfer-ui \
     -p 80:80 \
     -e BACKEND_URL=http://your-backend-host:8080 \
     --restart unless-stopped \
     transfer-ui:latest
   ```

## Configuration

### Environment Variables

- `BACKEND_URL`: The URL of your backend API service
  - Default: `http://host.docker.internal:8080`
  - For local development: `http://host.docker.internal:8080`
  - For production: `http://your-backend-domain.com:8080`
  - For Docker network: `http://backend-service:8080` (if backend is in same docker network)

### Port Configuration

The application runs on port 80 by default. To change the port, modify the port mapping in `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Change 8080 to your desired port
```

## Production Deployment

### On a Single Server

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd transfer-ui
   ```

2. **Set environment variables**:
   ```bash
   export BACKEND_URL=http://your-production-backend:8080
   ```

3. **Build and deploy**:
   ```bash
   docker-compose up -d --build
   ```

4. **Verify deployment**:
   ```bash
   docker ps
   curl http://localhost/health
   ```

### With Reverse Proxy (Nginx/Apache)

If you're using a reverse proxy in front of the Docker container:

1. Configure your reverse proxy to forward requests to `http://localhost:80`
2. Ensure the `BACKEND_URL` environment variable points to your backend service
3. The application will handle API proxying internally

### With Load Balancer

1. Deploy multiple instances:
   ```bash
   docker-compose up -d --scale transfer-ui=3
   ```

2. Configure your load balancer to distribute traffic across instances
3. Ensure all instances have the same `BACKEND_URL` configuration

## Updating the Application

1. **Pull latest changes**:
   ```bash
   git pull
   ```

2. **Rebuild and restart**:
   ```bash
   docker-compose up -d --build
   ```

## Troubleshooting

### Container won't start

- Check logs: `docker-compose logs transfer-ui`
- Verify Docker is running: `docker ps`
- Check port availability: `netstat -tuln | grep 80`

### API requests failing

- Verify `BACKEND_URL` is correct: `docker exec transfer-ui env | grep BACKEND_URL`
- Test backend connectivity: `curl $BACKEND_URL/transfer/v1/health`
- Check nginx logs: `docker exec transfer-ui cat /var/log/nginx/error.log`

### Static files not loading

- Verify build completed: `docker-compose logs transfer-ui | grep build`
- Check nginx configuration: `docker exec transfer-ui cat /etc/nginx/conf.d/default.conf`
- Ensure dist folder exists: `docker exec transfer-ui ls -la /usr/share/nginx/html`

## Health Check

The application includes a health check endpoint:

```bash
curl http://localhost/health
```

Should return: `healthy`

## Stopping the Application

```bash
docker-compose down
```

Or for direct Docker:

```bash
docker stop transfer-ui
docker rm transfer-ui
```

## Additional Notes

- The application uses nginx to serve static files and proxy API requests
- All API requests to `/transfer/*` are proxied to the backend service
- Static assets are cached for 1 year
- The application supports CORS for cross-origin requests
