# Chronos Timepiece Storefront & Admin Panel Deployment Guide

This guide outlines the step-by-step process to deploy the unified watchmaking storefront (Next.js 16) and the admin logistics dashboard (Vite + Vue 3) to production, including Firebase Firestore security configurations.

---

## 1. Firebase Rules Deployment

Secure the database before deploying the client storefront. Deploy the `firestore.rules` file configured in your project root using the Firebase CLI.

### Prerequisites:
Install the Firebase CLI:
```bash
npm install -g firebase-tools
```

### Steps:
1. Login to your Firebase Account:
   ```bash
   firebase login
   ```
2. Initialize your project directory:
   ```bash
   firebase init firestore
   ```
   *Choose "Use an existing project" and select your project.*
   *When prompted for rules file name, press Enter to keep `firestore.rules`.*
3. Deploy Security Rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

---

## 2. Storefront Deployment (Next.js 16)

The storefront is fully optimized for **Vercel**, which provides global multi-region load balancing, automated CDN caching, and secure Edge compute routing.

### Environment Setup:
Create a project on [Vercel](https://vercel.com) and add the following **Environment Variables**:

| Variable Key | Purpose / Value |
| :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Client API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Authentication Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`| Firebase Cloud Storage bucket URL |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase FCM Sender Identifier |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase Client Application ID |
| `RAZORPAY_KEY_ID` | Razorpay Live API Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay Live API Key Secret |
| `SMTP_HOST` | Outgoing SMTP server host (e.g., `smtp.gmail.com`) |
| `SMTP_PORT` | Outgoing SMTP server port (e.g., `587`) |
| `SMTP_USER` | SMTP username / email address |
| `SMTP_PASS` | SMTP password / app-specific token |
| `SMTP_FROM` | Email sender name & address (e.g., `"Protein Plus" <noreply@yourdomain.com>`) |

### Local Production Build Test:
Run a production compilation locally to verify file assets:
```bash
npm run build
```

---

## 3. Admin Dashboard Deployment (Vite + Vue 3)

The admin dashboard located inside `chronos-admin/` compiles to static HTML/JS assets and can be hosted for free on **Vercel**, **Netlify**, or **GitHub Pages**.

### Environment Setup:
Configure environment variables inside `chronos-admin/.env` (or set them on your hosting provider dashboard):

| Variable Key | Purpose / Value |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Firebase API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`| Firebase Messaging Sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase App ID |

### Build Command:
Navigate to the admin folder, install dependencies, and build:
```bash
cd chronos-admin
npm install
npm run build
```
Deploy the resulting static **`dist/`** directory to your static hosting service of choice.

---

## 4. Production Checklists

- [ ] **Razorpay Sandbox Toggle**: Swap the Razorpay keys in Vercel settings from `rzp_test_...` to `rzp_live_...` when migrating out of sandbox simulation testing.
- [ ] **Firestore Rules Active**: Verify Firestore security rule logs to ensure no public read/writes are happening on user files.
- [ ] **HTTPS Enforced**: The custom dynamic `src/proxy.ts` automatically forces HTTP Strict Transport Security (`HSTS`), but verify that your domain registrar is redirecting all standard port `80` traffic to secure port `443`.
