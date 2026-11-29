# Kavach AI Remastered — Firebase Hosting Deployment Guide
**Project:** Kavach AI Remastered (#BuildHybridAI 2026 Hackathon)  
**Firebase Project ID:** `kavach-ai-84cbf`  
**Live Hosting URL:** `https://kavach-ai-84cbf.web.app` / `https://kavach-ai-84cbf.firebaseapp.com`  

---

## 🚀 One-Command Deployment

Everything is pre-configured in `firebase.json` and `.firebaserc`.

### 1. Log in to Firebase CLI
Run this command in your terminal (a browser window will open for Google authentication):
```bash
firebase login
```

### 2. Build the Production Bundle
```bash
cd frontend
npm run build
cd ..
```

### 3. Deploy to Firebase Hosting
```bash
firebase deploy --only hosting
```

Your app will be immediately live at:
👉 **`https://kavach-ai-84cbf.web.app`**

---

## ⚙️ Configuration Files Reference

### `firebase.json` (Root)
```json
{
  "hosting": {
    "public": "frontend/dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

### `.firebaserc` (Root)
```json
{
  "projects": {
    "default": "kavach-ai-84cbf"
  }
}
```
