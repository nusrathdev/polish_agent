@echo off
echo � Polish Extension - AI Grammar Checker Setup
echo ================================================

where ollama >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Ollama not found. Please install it first:
    echo    Download from: https://ollama.ai
    pause
    exit /b 1
)

echo 📍 Port: 1337
echo 🌐 CORS: Enabled for Chrome extensions

echo 🛑 Stopping existing Ollama processes...
taskkill /F /IM ollama.exe 2>nul
timeout /t 2 >nul

echo 🔍 Checking required AI models...
ollama list | findstr "llama3.2:3b" >nul
if %errorlevel% neq 0 (
    echo 📥 Downloading llama3.2:3b ^(fast grammar checking^)...
    ollama pull llama3.2:3b
)

ollama list | findstr "qwen2.5:7b-instruct" >nul
if %errorlevel% neq 0 (
    echo 📥 Downloading qwen2.5:7b-instruct ^(text refinement^)...
    ollama pull qwen2.5:7b-instruct
)

echo ✅ All models ready!

echo 🎯 Starting Ollama server on port 1337...
echo 💡 Keep this window open while using the extension
echo.
set OLLAMA_HOST=0.0.0.0:1337
set OLLAMA_ORIGINS=chrome-extension://*,http://localhost:*,https://localhost:*,*
ollama serve
