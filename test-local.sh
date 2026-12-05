#!/bin/bash
# Local testing server using Python

echo "🎮 Starting Vice City 3D local server..."
echo "📂 Serving from: $(pwd)/public"
echo "🌐 Open: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop"
echo ""

cd public
python3 -m http.server 8000
