#!/bin/bash

# Deploy Script for PixelCraft Photo Editor
# This script helps you deploy both frontend and backend

echo "🚀 PixelCraft Photo Editor - Deployment Helper"
echo "================================================"
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git initialized"
    echo ""
fi

# Check if remote exists
if ! git remote | grep -q "origin"; then
    echo "⚠️  No remote repository found!"
    echo ""
    read -p "Enter your GitHub repository URL (or press Enter to skip): " REPO_URL
    if [ ! -z "$REPO_URL" ]; then
        git remote add origin "$REPO_URL"
        echo "✅ Remote added: $REPO_URL"
    fi
    echo ""
fi

# Show current status
echo "📊 Current Git Status:"
git status --short
echo ""

# Ask if user wants to commit
read -p "Do you want to commit and push changes? (y/n): " COMMIT_CHOICE
if [ "$COMMIT_CHOICE" = "y" ] || [ "$COMMIT_CHOICE" = "Y" ]; then
    read -p "Enter commit message (or press Enter for default): " COMMIT_MSG
    if [ -z "$COMMIT_MSG" ]; then
        COMMIT_MSG="Update for deployment"
    fi
    
    git add .
    git commit -m "$COMMIT_MSG"
    echo "✅ Changes committed"
    
    # Check if branch exists
    CURRENT_BRANCH=$(git branch --show-current)
    if [ -z "$CURRENT_BRANCH" ]; then
        git branch -M main
        CURRENT_BRANCH="main"
    fi
    
    # Push to remote
    if git remote | grep -q "origin"; then
        read -p "Push to GitHub? (y/n): " PUSH_CHOICE
        if [ "$PUSH_CHOICE" = "y" ] || [ "$PUSH_CHOICE" = "Y" ]; then
            git push -u origin "$CURRENT_BRANCH"
            echo "✅ Pushed to GitHub"
        fi
    fi
    echo ""
fi

echo "📝 Next Steps:"
echo "=============="
echo ""
echo "1. BACKEND DEPLOYMENT (Railway/Render/Heroku):"
echo "   - Go to your deployment platform"
echo "   - Connect GitHub repository"
echo "   - Set Root Directory: backend"
echo "   - Add Environment Variable: FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor"
echo "   - Copy backend URL"
echo ""
echo "2. UPDATE FRONTEND API URL:"
echo "   - Open: frontend/js/api/api-client.js"
echo "   - Find: return '';"
echo "   - Replace with: return 'YOUR_BACKEND_URL';"
echo "   - Commit and push"
echo ""
echo "3. FRONTEND DEPLOYMENT (GitHub Pages):"
echo "   - Go to GitHub repository → Settings → Pages"
echo "   - Source: Branch main, Folder: /frontend"
echo "   - Save and wait 2-3 minutes"
echo ""
echo "4. UPDATE BACKEND CORS:"
echo "   - Update FRONTEND_URL in backend environment variables"
echo "   - Redeploy backend"
echo ""
echo "📖 For detailed instructions, see DEPLOY.md"
echo ""
echo "✅ Done! Good luck with deployment! 🚀"

