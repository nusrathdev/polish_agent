#!/bin/bash

# Package Polish Extension for Distribution
# This creates a ready-to-use package for colleagues

echo "📦 Packaging Polish Extension for distribution..."

# Create distribution folder
DIST_DIR="polish_extension_package"
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"

# Copy extension files
echo "📋 Copying extension files..."
cp -r background.js content.js manifest.json popup.* styles.css worker.js icons/ "$DIST_DIR/"

# Copy setup files
echo "📋 Copying setup files..."
cp start_ollama.sh start_ollama.bat SETUP.md "$DIST_DIR/"
cp test.html "$DIST_DIR/" 2>/dev/null || true

# Make scripts executable
chmod +x "$DIST_DIR/start_ollama.sh"

# Create simple README for the package
cat > "$DIST_DIR/README.md" << 'EOF'
# Polish Grammar Extension

## Quick Start
1. Install Ollama: https://ollama.ai
2. Download models: `ollama pull llama3.2:3b && ollama pull qwen2.5:7b-instruct`
3. Run: `./start_ollama.sh` (Mac/Linux) or `start_ollama.bat` (Windows)
4. Load extension in Chrome from this folder

See SETUP.md for detailed instructions.
EOF

# Create ZIP package
echo "🗜️ Creating ZIP package..."
zip -r "${DIST_DIR}.zip" "$DIST_DIR/" >/dev/null 2>&1

echo "✅ Package created:"
echo "   📁 Folder: $DIST_DIR/"
echo "   📦 ZIP: ${DIST_DIR}.zip"
echo ""
echo "🚀 Ready to share with colleagues!"
