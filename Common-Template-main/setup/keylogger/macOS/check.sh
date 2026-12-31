#!/bin/bash
set -e

echo "Checking macOS environment..."
echo "System: $(sw_vers -productName)"
echo "Version: $(sw_vers -productVersion)"
echo "Architecture: $(uname -m)"

if [ "$(uname -m)" = "arm64" ]; then
    echo "Apple Silicon detected."
fi

echo "Environment check complete."
