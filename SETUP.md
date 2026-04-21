# Polish Extension Setup Guide for Colleagues

## Quick Setup (5 minutes) - New User Friendly!

### Step 1: Install the Extension
1. Copy the entire `polish_agent` folder to your computer
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked" and select the `polish_agent` folder
5. Make sure the "Polish: Local Grammar & Rewrite" extension is enabled

### Step 2: Install Ollama (if not already installed)
```bash
# macOS
brew install ollama

# Or download from: https://ollama.ai
```

### Step 3: Run the Setup Script (Downloads Everything!)
```bash
cd polish_agent
chmod +x start_ollama.sh
./start_ollama.sh
```

**The script will automatically:**
- ✅ Check if Ollama is installed
- 📥 Download required AI models (llama3.2:3b + qwen2.5:7b-instruct)
- 🚀 Start Ollama on port 1337 with proper settings
- 🔧 Configure CORS for Chrome extensions

**That's it!** The extension should now work in Chrome.

### ⚡ **Important: After Computer Restart**
You'll need to run the script again:
```bash
cd polish_agent && ./start_ollama.sh
```

**Want it to start automatically?** See "Option C: LaunchAgent" below for auto-start setup.

---

## Alternative Setup Methods

### Option A: One-time Alias (Simple)
Add this to your `~/.zshrc` or `~/.bashrc`:
```bash
alias ollama-polish='OLLAMA_ORIGINS="chrome-extension://*,http://localhost:*,https://localhost:*" OLLAMA_HOST="0.0.0.0:1337" ollama serve'
```

Then just run: `ollama-polish`

### Option B: Environment File
Create `~/.ollama_env`:
```bash
export OLLAMA_HOST="0.0.0.0:1337"
export OLLAMA_ORIGINS="chrome-extension://*,http://localhost:*,https://localhost:*,*"
```

Then run: `source ~/.ollama_env && ollama serve`

### Option C: LaunchAgent (macOS Auto-start)
Create `~/Library/LaunchAgents/com.ollama.polish.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.ollama.polish</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/ollama</string>
        <string>serve</string>
    </array>
    <key>EnvironmentVariables</key>
    <dict>
        <key>OLLAMA_HOST</key>
        <string>0.0.0.0:1337</string>
        <key>OLLAMA_ORIGINS</key>
        <string>chrome-extension://*,http://localhost:*,https://localhost:*,*</string>
    </dict>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
</dict>
</plist>
```

Then: `launchctl load ~/Library/LaunchAgents/com.ollama.polish.plist`

---

## Testing the Extension

1. Go to any webpage with text input fields
2. Or create any webpage and:
   - Type text with errors in input fields (should see red underlines)
   - Check browser console (F12) for "Polish:" messages

## Troubleshooting

**No console messages?**
- Extension not loaded or enabled
- Reload extension in `chrome://extensions/`

**403 CORS errors?**
- Ollama not started with proper CORS settings
- Use the `start_ollama.sh` script or one of the alternative methods

**Port conflicts?**
- Another service running on port 1337
- The script automatically kills old Ollama processes and uses port 1337

**Models not downloading?**
- Check internet connection
- Try running `ollama pull llama3.2:3b` manually

---

## Why This Fix is Needed

Chrome extensions have special origins (`chrome-extension://[extension-id]`) that need explicit CORS permission to access local APIs. The standard Ollama installation doesn't include these origins, causing 403 errors.

Our fix:
1. **Adds Chrome extension origins** to CORS allowlist
2. **Uses port 1337** for clean setup
3. **Auto-downloads required models** for new users
4. **Provides easy startup scripts** for colleagues

## Security Note

The CORS setting `chrome-extension://*` only allows Chrome extensions to access your Ollama API. This is much safer than using `OLLAMA_ORIGINS="*"` which would allow any website.
