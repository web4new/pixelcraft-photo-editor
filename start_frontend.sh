#!/bin/bash

echo "Starting PixelCraft Photo Editor Frontend..."
echo

cd frontend

echo "Starting frontend server on http://localhost:8080"
echo "Press Ctrl+C to stop the server"
echo
python3 -m http.server 8080

