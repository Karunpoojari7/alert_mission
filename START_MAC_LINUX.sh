#!/bin/bash
echo ""
echo "================================================"
echo "  NETWATCH.AI v3 - INSTANT START"
echo "================================================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 not found!"
    echo "Install: sudo apt install python3  (Linux)"
    echo "         brew install python3      (Mac)"
    exit 1
fi

echo "[1/3] Starting backend..."
python3 server.py &
BACKEND_PID=$!
sleep 3

echo "[2/3] Backend running (PID: $BACKEND_PID)"

# Start frontend if npm exists
if command -v npm &> /dev/null; then
    echo "[3/3] Starting frontend..."
    cd frontend
    npm install --silent
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    sleep 5
    echo ""
    echo "================================================"
    echo "  OPEN: http://localhost:3000"
    echo "  LOGIN: admin@netwatch.ai / admin123"
    echo "================================================"
    # Open browser
    if command -v xdg-open &> /dev/null; then xdg-open http://localhost:3000
    elif command -v open &> /dev/null; then open http://localhost:3000; fi
else
    echo "NOTE: Node.js not found — only API running"
    echo "Open: http://localhost:8000/api/docs"
fi

echo ""
echo "Press Ctrl+C to stop all services"
wait
