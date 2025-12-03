# ⚡ Stripe Webhook Quick Start

**Do these steps RIGHT NOW to set up Stripe webhooks:**

---

## Step 1: Install Stripe CLI

```bash
brew install stripe/stripe-cli/stripe
```

---

## Step 2: Login to Stripe

```bash
stripe login
```

This opens your browser - click "Allow access"

---

## Step 3: Start Webhook Listener

**Open a NEW terminal window** and run:

```bash
cd /Users/hud/Desktop/GitHubDesktop/Ecommerce-template/backend
stripe listen --forward-to localhost:8000/api/webhooks/stripe
```

**You'll see:**
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx
```

---

## Step 4: Update .env File

Copy the `whsec_xxxxxxxxxxxxx` from Step 3 and replace this line in `backend/.env`:

**Current:**
```bash
STRIPE_WEBHOOK_SECRET=whsec_replace_this_after_running_stripe_listen
```

**Replace with:**
```bash
STRIPE_WEBHOOK_SECRET=whsec_YOUR_ACTUAL_SECRET_HERE
```

---

## ✅ You're Done!

**Keep these running while developing:**
- Terminal 1: Backend server
- Terminal 2: Stripe CLI listener (`stripe listen...`)

**When you see this in the Stripe CLI, it's working:**
```
2025-11-29 14:30:15   --> checkout.session.completed [evt_xxxxx]
2025-11-29 14:30:15   <-- [200] POST http://localhost:8000/api/webhooks/stripe
```

---

## 🧪 Test It Works

After implementing the webhook endpoint, test it:

```bash
stripe trigger checkout.session.completed
```

---

## 📚 More Details

See `STRIPE_WEBHOOK_SETUP.md` for:
- Production setup
- Troubleshooting
- Test card numbers
- Security best practices

---

## 🎯 Next: Implement the Webhook Handler

Now that Stripe is configured, we can implement:
1. `POST /api/cart/checkout` - Create checkout session
2. `POST /api/webhooks/stripe` - Handle payment confirmation
