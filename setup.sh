#!/bin/bash

# Setup script for Wild Apricot Test Automation
# This script helps set up the project and run tests

echo "Wild Apricot Playwright Setup"
echo "======================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "Node.js version: $(node --version)"
echo ""

# Install dependencies
echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

echo ""

# Install Playwright browsers
echo "Installing Playwright browsers..."
npx playwright install chromium

if [ $? -ne 0 ]; then
    echo "Failed to install Playwright browsers"
    exit 1
fi

echo ""
echo "======================================"
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Set your test credentials:"
echo "   export TEST_EMAIL=\"your-email@example.com\""
echo "   export TEST_PASSWORD=\"your-password\""
echo ""
echo "2. Run tests:"
echo "   npm test          # Run tests"
echo "   npm run test:ui   # UI mode"
echo "   npm run report    # Open HTML report"
echo ""
echo "======================================"
