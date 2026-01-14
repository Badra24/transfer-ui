#!/bin/bash
# ============================================================================
# Transfer UI - Start Script
# ============================================================================
#
# This script starts the Transfer UI React application.
#
# Usage:
#   ./start.sh          # Start in development mode
#   ./start.sh build    # Build for production
#   ./start.sh preview  # Preview production build
#   ./start.sh install  # Install dependencies
#
# ============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default configuration
PORT="${PORT:-5173}"
BACKEND_URL="${BACKEND_URL:-http://localhost:8080}"

# Parse command line arguments
MODE="${1:-run}"

echo ""
echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}  Transfer UI${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""

# Function to kill process on port
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port 2>/dev/null)
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}⚠️  Port $port is in use by PID $pid${NC}"
        echo -e "${YELLOW}   Killing process...${NC}"
        kill -9 $pid 2>/dev/null
        sleep 1
        echo -e "${GREEN}   ✓ Process killed${NC}"
    fi
}

# Function to check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}📋 Checking prerequisites...${NC}"
    
    # Kill existing process on port if running
    kill_port $PORT
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo -e "${RED}❌ Node.js 18+ required. Current: Node $NODE_VERSION${NC}"
        exit 1
    fi
    echo -e "   ${GREEN}✓${NC} Node.js $(node -v)"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm not found${NC}"
        exit 1
    fi
    echo -e "   ${GREEN}✓${NC} npm $(npm -v)"
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        echo -e "   ${YELLOW}⚠${NC} node_modules not found, installing dependencies..."
        npm install
    else
        echo -e "   ${GREEN}✓${NC} Dependencies installed"
    fi
    
    # Check if backend is running
    if curl -s --connect-timeout 2 "$BACKEND_URL/transfer/v1/health" > /dev/null 2>&1; then
        echo -e "   ${GREEN}✓${NC} Backend accessible at $BACKEND_URL"
    else
        echo -e "   ${YELLOW}⚠${NC} Backend not accessible at $BACKEND_URL"
        echo -e "      Make sure transfer-service-mirror is running"
    fi
    
    echo ""
}

# Function to display configuration
show_config() {
    echo -e "${YELLOW}⚙️  Configuration:${NC}"
    echo "   Dev Server Port:  $PORT"
    echo "   Backend URL:      $BACKEND_URL"
    echo ""
}

# Function to install dependencies
install_deps() {
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed!${NC}"
    echo ""
}

# Function to run development server
run_dev() {
    echo -e "${GREEN}🚀 Starting Transfer UI...${NC}"
    echo ""
    echo -e "${BLUE}Access points:${NC}"
    echo "   📍 UI:      http://localhost:$PORT"
    echo ""
    echo -e "${YELLOW}Press Ctrl+C to stop${NC}"
    echo ""
    
    npm run dev
}

# Function to build for production
build_prod() {
    echo -e "${YELLOW}🔨 Building for production...${NC}"
    npm run build
    echo -e "${GREEN}✅ Build complete! Output in 'dist' folder${NC}"
    echo ""
}

# Function to preview production build
preview_build() {
    echo -e "${GREEN}👀 Previewing production build...${NC}"
    npm run preview
}

# Main execution
case "$MODE" in
    "run"|"start"|"dev")
        check_prerequisites
        show_config
        run_dev
        ;;
    "build")
        check_prerequisites
        build_prod
        ;;
    "preview")
        check_prerequisites
        preview_build
        ;;
    "install")
        install_deps
        ;;
    "help"|"-h"|"--help")
        echo "Usage: ./start.sh [command]"
        echo ""
        echo "Commands:"
        echo "  run, start, dev  Start development server (default)"
        echo "  build            Build for production"
        echo "  preview          Preview production build"
        echo "  install          Install dependencies"
        echo "  help             Show this help"
        echo ""
        echo "Environment variables:"
        echo "  PORT             Dev server port (default: 5173)"
        echo "  BACKEND_URL      Backend URL (default: http://localhost:8080)"
        echo ""
        ;;
    *)
        echo -e "${RED}Unknown command: $MODE${NC}"
        echo "Run './start.sh help' for usage"
        exit 1
        ;;
esac
