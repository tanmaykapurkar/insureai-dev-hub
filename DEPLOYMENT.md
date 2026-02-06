# InsureAI Developer Hub - Deployment Guide

This guide will help you deploy the InsureAI Developer Hub to **Vercel** (frontend) and **Render** (backend) for free.

## Prerequisites

1. GitHub account
2. Your code pushed to a GitHub repository
3. Vercel account (free): https://vercel.com
4. Render account (free): https://render.com

---

## Step 1: Push Code to GitHub

If not already done, push your code to GitHub:

```bash
# In the root insureai-dev-hub folder
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/insureai-dev-hub.git
git push -u origin main
```

---

## Step 2: Deploy Backend to Render

### 2.1 Create New Web Service

1. Go to [render.com](https://render.com) and sign in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure the service:

| Setting | Value |
|---------|-------|
| **Name** | `insureai-dev-hub-api` |
| **Region** | Choose closest to your users |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

### 2.2 Add Environment Variables

Under **"Environment"**, add these variables:

| Key | Value |
|-----|-------|
| `SUPABASE_URL` | Your Supabase URL |
| `SUPABASE_ANON_KEY` | Your Supabase anon key |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `NODE_ENV` | `production` |

5. Click **"Create Web Service"**

### 2.3 Get Your Backend URL

After deployment, Render will give you a URL like:
```
https://insureai-dev-hub-api.onrender.com
```

**Save this URL** — you'll need it for the frontend.

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Create New Project

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Configure the project:

| Setting | Value |
|---------|-------|
| **Framework Preset** | `Vite` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### 3.2 Add Environment Variable

Under **"Environment Variables"**, add:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://YOUR-BACKEND-URL.onrender.com/api` |

Replace `YOUR-BACKEND-URL` with your actual Render backend URL.

5. Click **"Deploy"**

### 3.3 Your Frontend URL

Vercel will give you a URL like:
```
https://insureai-dev-hub.vercel.app
```

---

## Step 4: Keep Backend Awake (Optional but Recommended)

Render's free tier sleeps after 15 minutes of inactivity. To prevent this:

### Option A: UptimeRobot (Free)

1. Go to [uptimerobot.com](https://uptimerobot.com) and create a free account
2. Click **"+ Add New Monitor"**
3. Configure:
   - **Monitor Type**: HTTP(s)
   - **Friendly Name**: InsureAI Dev Hub API
   - **URL**: `https://YOUR-BACKEND-URL.onrender.com/api/health`
   - **Monitoring Interval**: 5 minutes

This will ping your backend every 5 minutes, keeping it awake!

---

## Verification

After deployment, verify everything works:

1. **Backend Health Check**: Visit `https://YOUR-BACKEND-URL.onrender.com/api/health`
   - Should return: `{"status":"ok","message":"InsureAI Developer Hub API is running"}`

2. **Frontend**: Visit your Vercel URL
   - The app should load and connect to your backend

---

## Sharing with Your Team

Simply share these URLs with your dev team:

- **App URL**: `https://insureai-dev-hub.vercel.app` (or your custom Vercel URL)
- **API URL**: `https://insureai-dev-hub-api.onrender.com`

---

## Troubleshooting

### "Failed to fetch" errors in frontend
- Make sure `VITE_API_URL` is set correctly in Vercel
- Ensure the URL ends with `/api` (e.g., `https://xxx.onrender.com/api`)
- Redeploy frontend after adding the environment variable

### Backend takes 30+ seconds to respond
- This is normal for the first request after sleep (Render free tier)
- Set up UptimeRobot to prevent sleeping

### CORS errors
- The backend already has CORS enabled for all origins
- If issues persist, check the Render logs

---

## Cost Summary

| Service | Cost |
|---------|------|
| Vercel (Frontend) | **$0** |
| Render (Backend) | **$0** |
| UptimeRobot | **$0** |
| **Total** | **$0/month** |
