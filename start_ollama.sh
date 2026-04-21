#!/bin/bash

# Polish Extension - Ollama Startup Script
# This script starts Ollama with proper CORS settings for Chrome extensions

echo "� Polish Extension - AI Grammar Checker Setup"
echo "================================================"

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama not found. Please install it first:"
    echo "   macOS: brew install ollama"
    echo "   Or download from: https://ollama.ai"
    exit 1
fi

echo "📍 Port: 1337"
echo "🌐 CORS: Enabled for Chrome extensions"

# Kill any existing Ollama processes
echo "🛑 Stopping existing Ollama processes..."
pkill -f ollama 2>/dev/null || true
sleep 2

# Check if required models are installed
echo "🔍 Checking required AI models..."
if ! ollama list | grep -q "llama3.2:3b"; then
    echo "📥 Downloading llama3.2:3b (fast grammar checking)..."
    ollama pull llama3.2:3b
fi

if ! ollama list | grep -q "qwen2.5:7b-instruct"; then
    echo "📥 Downloading qwen2.5:7b-instruct (text refinement)..."
    ollama pull qwen2.5:7b-instruct
fi

echo "✅ All models ready!"

# Set environment variables for Chrome extension compatibility
export OLLAMA_HOST="0.0.0.0:1337"
export OLLAMA_ORIGINS="chrome-extension://*,http://localhost:*,https://localhost:*,*"

echo "🎯 Starting Ollama server on port 1337..."
echo "💡 Keep this terminal open while using the extension"
echo ""
ollama serve
