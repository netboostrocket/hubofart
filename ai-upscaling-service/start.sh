#!/bin/bash

# HubOfArt AI Upscaling Service Startup Script

echo "🎨 Starting HubOfArt AI Upscaling Service..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Check if requirements are installed
if [ ! -f "venv/.requirements_installed" ]; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
    touch venv/.requirements_installed
    echo "✅ Dependencies installed"
else
    echo "✅ Dependencies already installed"
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Copying from .env.example..."
    cp .env.example .env
    echo "Please edit .env with your configuration"
fi

# Create necessary directories
mkdir -p uploads outputs models

echo ""
echo "🚀 Starting FastAPI server..."
echo "📡 Server will be available at: http://localhost:8000"
echo "📚 API docs: http://localhost:8000/docs"
echo ""

# Start the server
python main.py
