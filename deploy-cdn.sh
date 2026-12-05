#!/bin/bash
# Deploy to free CDN (Surge.sh - no signup required for first deploy)

echo "🚀 Deploying Vice City 3D to CDN..."

# Check if surge is installed
if ! command -v surge &> /dev/null; then
    echo "📦 Installing Surge CLI..."
    npm install -g surge 2>/dev/null || {
        echo "⚠️  npm not available, using alternative deployment method"
        echo ""
        echo "📋 Manual deployment options:"
        echo "1. Netlify Drop: https://app.netlify.com/drop"
        echo "2. Surge.sh: npm install -g surge && surge ./public"
        echo "3. Vercel: npx vercel ./public"
        echo "4. Cloudflare Pages: Drag ./public to https://pages.cloudflare.com"
        echo ""
        echo "📁 Your files are ready in: ./public/"
        exit 1
    }
fi

# Deploy
cd public
surge . --domain vice-city-3d-$(date +%s).surge.sh
