#!/bin/bash

echo "Starting PixelCraft Photo Editor Backend..."
echo

if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Please run ./setup.sh first."
    exit 1
fi

source venv/bin/activate
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file from example..."
    cp .env.example .env
fi

echo "Starting FastAPI server on http://localhost:8000"
echo "Press Ctrl+C to stop the server"
echo
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

