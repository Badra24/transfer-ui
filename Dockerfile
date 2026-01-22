# Multi-stage build for React + Vite application

# Stage 1: Build the application
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Copy custom nginx configuration template
# The nginx image automatically processes .template files in /etc/nginx/templates/
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Copy built application from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Set default backend URL (can be overridden via environment variable)
ENV BACKEND_URL=http://host.docker.internal:8080

# Expose port 80
EXPOSE 80

# Nginx entrypoint automatically processes templates on startup
# No need to override CMD, default nginx command is fine
