#!/bin/bash
# Simple CDN upload using transfer.sh (no signup required)

echo "🚀 Vice City 3D - CDN Upload"
echo ""

# Create a zip of the public folder
cd public
zip -r ../vice-city-3d.zip . -x "*.DS_Store" > /dev/null 2>&1
cd ..

echo "📦 Package created: vice-city-3d.zip"
echo "📤 Uploading to CDN..."
echo ""

# Upload to transfer.sh (free, anonymous, 14-day hosting)
URL=$(curl --upload-file vice-city-3d.zip https://transfer.sh/vice-city-3d.zip 2>/dev/null)

if [ $? -eq 0 ]; then
    echo "✅ Upload successful!"
    echo ""
    echo "📥 Download link: $URL"
    echo ""
    echo "📋 To deploy:"
    echo "1. Download the file from the link above"
    echo "2. Extract vice-city-3d.zip"
    echo "3. Upload extracted files to any static host:"
    echo "   - Netlify Drop: https://app.netlify.com/drop"
    echo "   - Vercel: https://vercel.com"
    echo "   - Cloudflare Pages: https://pages.cloudflare.com"
    echo "   - GitHub Pages: https://pages.github.com"
    echo ""
    echo "🎮 Or test locally:"
    echo "   ./test-local.sh"
else
    echo "❌ Upload failed"
    echo ""
    echo "📋 Manual deployment options:"
    echo ""
    echo "1. Netlify Drop (Easiest):"
    echo "   - Go to: https://app.netlify.com/drop"
    echo "   - Drag ./public folder"
    echo "   - Get instant live URL"
    echo ""
    echo "2. GitHub Pages:"
    echo "   - Push ./public to gh-pages branch"
    echo "   - Enable Pages in repo settings"
    echo ""
    echo "3. Cloudflare Pages:"
    echo "   - Go to: https://pages.cloudflare.com"
    echo "   - Upload ./public folder"
    echo ""
    echo "4. Any web host:"
    echo "   - Upload ./public contents via FTP/SFTP"
fi

# Cleanup
rm -f vice-city-3d.zip
