#!/bin/bash

echo "Setting up PixelCraft Photo Editor..."
echo

echo "Creating virtual environment..."
python3 -m venv venv
if [ $? -ne 0 ]; then
    echo "Failed to create virtual environment. Make sure Python 3 is installed."
    exit 1
fi

echo
echo "Activating virtual environment..."
source venv/bin/activate

echo
echo "Installing backend dependencies..."
cd backend
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Failed to install dependencies."
    exit 1
fi

cd ..
echo
echo "Setup complete!"
echo
echo "To start the backend server, run: ./start_backend.sh"
echo "To start the frontend server, run: ./start_frontend.sh"
echo

