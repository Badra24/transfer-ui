# Docker Deployment Guide

This guide explains how to deploy the Transfer UI application using Docker.

## Prerequisites

- Docker installed on your server
- Docker Compose (optional, for easier deployment)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Build and run:**
   ```bash
   docker-compose up -d
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - The nginx proxy will forward `/transfer` requests to the backend

3. **Stop the application:**
   ```bash
   docker-compose down
   ```

### Option 2: Using Docker directly

1. **Build the Docker image:**
   ```bash
   docker build -t transfer-ui:latest .
   ```

2. **Run the container:**
   ```bash
   docker run -d \
     --name transfer-ui \
     -p 3000:80 \
     --network transfer-network \
     transfer-ui:latest
   ```

3. **If backend is on the same network:**
   ```bash
   # Create network first
   docker network create transfer-network
   
   # Run with network
   docker run -d \
     --name transfer-ui \
     -p 3000:80 \
     --network transfer-network \
     transfer-ui:latest
   ```

## Configuration

### Backend URL Configuration

The nginx configuration in `nginx.conf` proxies `/transfer` requests to `http://backend:8080`.

**If your backend is NOT in Docker:**

1. **Option A: Update nginx.conf**
   - Change `proxy_pass http://backend:8080;` to your backend URL
   - Rebuild the Docker image

2. **Option B: Use host network mode**
   ```bash
   docker run -d \
     --name transfer-ui \
     -p 3000:80 \
     --network host \
     transfer-ui:latest
   ```
   Then update nginx.conf to use `http://localhost:8080` or your backend IP

3. **Option B: Use environment variable (requires nginx template)**
   - Use a tool like `envsubst` or `dockerize` to inject environment variables

### Production Deployment

1. **Build for production:**
   ```bash
   docker build -t transfer-ui:latest .
   ```

2. **Tag for registry (if using Docker registry):**
   ```bash
   docker tag transfer-ui:latest your-registry.com/transfer-ui:latest
   docker push your-registry.com/transfer-ui:latest
   ```

3. **Deploy on server:**
   ```bash
   docker pull your-registry.com/transfer-ui:latest
   docker run -d \
     --name transfer-ui \
     -p 80:80 \
     --restart unless-stopped \
     your-registry.com/transfer-ui:latest
   ```

## Server Deployment Steps

1. **Copy files to server:**
   ```bash
   scp -r . user@server:/opt/transfer-ui/
   ```

2. **SSH into server:**
   ```bash
   ssh user@server
   cd /opt/transfer-ui
   ```

3. **Build and run:**
   ```bash
   docker-compose up -d --build
   ```

4. **Check logs:**
   ```bash
   docker-compose logs -f transfer-ui
   ```

5. **Update application:**
   ```bash
   git pull  # or copy new files
   docker-compose up -d --build
   ```

## Troubleshooting

### Backend connection issues

- Check if backend is accessible from the container
- Verify network configuration
- Check nginx logs: `docker logs transfer-ui`

### Port conflicts

- Change the port mapping in docker-compose.yml: `"8080:80"` instead of `"3000:80"`

### Build issues

- Ensure Node.js 18+ is available in the builder stage
- Check that all dependencies are in package.json

## Environment Variables

Currently, the app uses hardcoded API paths. For production, consider:

1. Using environment variables for backend URL
2. Updating `vite.config.js` to use `import.meta.env.VITE_API_URL`
3. Using a build-time environment variable injection
