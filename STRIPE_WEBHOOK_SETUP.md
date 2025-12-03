# 🔔 Stripe Webhook Setup Guide

This guide walks you through setting up Stripe webhooks for your e-commerce platform.

---

## 📋 What Are Webhooks?

Webhooks are how Stripe notifies your backend when events happen (like successful payments). When a user completes payment on Stripe's checkout page, Stripe sends a webhook to your backend to confirm the payment.

**Flow:**
1. User completes payment on Stripe →
2. Stripe sends webhook to your backend →
3. Your backend creates enrollments →
4. User gets access to courses

---

## 🎯 Two Setup Methods

You'll need **both** setups:
1. **Local Development** - Testing on your computer (Stripe CLI)
2. **Production** - When you deploy (Stripe Dashboard)

---

## 🛠️ Part 1: Local Development Setup

### Step 1: Install Stripe CLI

**macOS:**
```bash
brew install stripe/stripe-cli/stripe
```

**Windows:**
Download from: https://github.com/stripe/stripe-cli/releases/latest

**Linux:**
```bash
wget https://github.com/stripe/stripe-cli/releases/download/v1.19.0/stripe_1.19.0_linux_x86_64.tar.gz
tar -xvf stripe_1.19.0_linux_x86_64.tar.gz
sudo mv stripe /usr/local/bin/
```

### Step 2: Login to Stripe CLI

```bash
stripe login
```

This will:
1. Open your browser
2. Ask you to allow access
3. Link the CLI to your Stripe account

### Step 3: Get Your Stripe Secret Key

1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy your **Secret key** (starts with `sk_test_...`)
3. Add to `backend/.env`:

```bash
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here  # We'll get this in Step 4
```

### Step 4: Start Webhook Forwarding

This forwards Stripe webhooks from the internet to your local backend.

**Open a new terminal window and run:**
```bash
cd /Users/hud/Desktop/GitHubDesktop/Ecommerce-template/backend
stripe listen --forward-to localhost:8000/api/webhooks/stripe
```

**You'll see:**
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx
```

**IMPORTANT**: Copy that `whsec_xxxxxxxxxxxxx` value and add it to your `.env`:
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### Step 5: Keep Stripe CLI Running

**Important**: Keep that terminal window open while developing! The Stripe CLI must be running to forward webhooks.

You should see messages like:
```
2025-11-29 14:30:15   --> charge.succeeded [evt_xxxxx]
2025-11-29 14:30:15   <-- [200] POST http://localhost:8000/api/webhooks/stripe
```

---

## 🧪 Testing Local Webhooks

### Method 1: Trigger Test Events

In another terminal:
```bash
# Trigger a successful checkout
stripe trigger checkout.session.completed
```

### Method 2: Real Test Payment

1. Start your backend:
```bash
cd backend
source venv/bin/activate
python -m uvicorn app.main:app --reload
```

2. In another terminal, test checkout:
```bash
# Get a JWT token from http://localhost:3000/test-token
TOKEN="your_jwt_token"

# Add a course to cart (replace with real course ID)
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"course_id": "YOUR_COURSE_ID", "quantity": 1}' \
  http://localhost:8000/api/cart/items

# Create checkout session
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/cart/checkout
```

3. You'll get a checkout URL like:
```json
{
  "checkout_url": "https://checkout.stripe.com/c/pay/cs_test_xxxxx"
}
```

4. Open that URL in your browser
5. Use Stripe test card:
   - **Card Number**: `4242 4242 4242 4242`
   - **Expiry**: Any future date (e.g., `12/34`)
   - **CVC**: Any 3 digits (e.g., `123`)
   - **ZIP**: Any 5 digits (e.g., `12345`)

6. Complete payment
7. Watch the Stripe CLI terminal - you should see the webhook!

---

## 🌐 Part 2: Production Setup (After Deployment)

### Step 1: Deploy Your Backend

First, deploy your backend to a server with a public URL (e.g., Heroku, Railway, DigitalOcean, AWS, etc.)

Example production URL: `https://your-app.com`

### Step 2: Create Webhook Endpoint in Stripe Dashboard

1. Go to https://dashboard.stripe.com/webhooks
2. Click **"Add endpoint"**
3. Enter your webhook URL:
   ```
   https://your-app.com/api/webhooks/stripe
   ```

4. Select events to listen to:
   - ✅ `checkout.session.completed`
   - ✅ `checkout.session.async_payment_succeeded`
   - ✅ `checkout.session.async_payment_failed`

5. Click **"Add endpoint"**

### Step 3: Get Production Webhook Secret

After creating the endpoint:
1. Click on the endpoint you just created
2. Click **"Reveal"** under "Signing secret"
3. Copy the secret (starts with `whsec_...`)
4. Add to your production environment variables:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_production_secret_here
   ```

### Step 4: Update Production Stripe Key

1. Go to https://dashboard.stripe.com/apikeys
2. Toggle from **Test mode** to **Live mode** (top right)
3. Copy your **Live Secret key** (starts with `sk_live_...`)
4. Add to production environment:
   ```bash
   STRIPE_SECRET_KEY=sk_live_your_production_key_here
   ```

---

## 🔒 Security Best Practices

### 1. Webhook Signature Verification

Your backend MUST verify webhook signatures. This is already implemented in the code:

```python
# In app/api/webhooks.py
stripe.Webhook.construct_event(
    payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
)
```

This ensures webhooks actually come from Stripe, not attackers.

### 2. Never Expose Secret Keys

- ✅ Keep `.env` in `.gitignore`
- ✅ Never commit secret keys to Git
- ✅ Use environment variables in production
- ❌ Never put keys in code files

### 3. Use Test Mode for Development

- Test mode keys: `sk_test_...` and `whsec_test_...`
- Live mode keys: `sk_live_...` (production only)

---

## 📊 Monitoring Webhooks

### In Stripe Dashboard

1. Go to https://dashboard.stripe.com/webhooks
2. Click on your webhook endpoint
3. View **"Logs"** tab to see:
   - Successful deliveries
   - Failed deliveries
   - Retry attempts

### Common Issues

**Issue**: Webhook shows "Failed" in Stripe Dashboard

**Solutions:**
- Check your backend is running and accessible
- Verify webhook URL is correct
- Check backend logs for errors
- Ensure `STRIPE_WEBHOOK_SECRET` is set correctly

**Issue**: Signature verification fails

**Solution:**
- Make sure `STRIPE_WEBHOOK_SECRET` matches the one from Stripe
- Don't modify the raw request body before verification

---

## 🧪 Testing Checklist

### Local Development
- [ ] Stripe CLI installed
- [ ] Stripe CLI logged in
- [ ] Backend `.env` has `STRIPE_SECRET_KEY`
- [ ] Backend `.env` has `STRIPE_WEBHOOK_SECRET`
- [ ] Stripe CLI forwarding running: `stripe listen --forward-to localhost:8000/api/webhooks/stripe`
- [ ] Backend server running
- [ ] Can trigger test events: `stripe trigger checkout.session.completed`
- [ ] Can complete test checkout with card `4242 4242 4242 4242`

### Production (After Deployment)
- [ ] Backend deployed with public URL
- [ ] Webhook endpoint added in Stripe Dashboard
- [ ] Production `STRIPE_WEBHOOK_SECRET` set
- [ ] Production `STRIPE_SECRET_KEY` set (live mode)
- [ ] Test webhook delivery from Stripe Dashboard
- [ ] Monitor webhook logs

---

## 🎯 Quick Start Commands

### Terminal 1: Start Backend
```bash
cd backend
source venv/bin/activate
python -m uvicorn app.main:app --reload
```

### Terminal 2: Start Stripe CLI Listener
```bash
stripe listen --forward-to localhost:8000/api/webhooks/stripe
```

### Terminal 3: Test Webhook
```bash
# Trigger test event
stripe trigger checkout.session.completed

# Or do a real test checkout (after implementing checkout endpoint)
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/cart/checkout
```

---

## 📚 Stripe Test Cards

Use these for testing different scenarios:

| Card Number | Scenario |
|-------------|----------|
| `4242 4242 4242 4242` | ✅ Successful payment |
| `4000 0025 0000 3155` | ✅ Requires authentication |
| `4000 0000 0000 9995` | ❌ Declined (insufficient funds) |
| `4000 0000 0000 0069` | ❌ Expired card |

For all cards:
- **Expiry**: Any future date
- **CVC**: Any 3 digits
- **ZIP**: Any 5 digits

More test cards: https://stripe.com/docs/testing#cards

---

## 🔗 Useful Links

- **Stripe Dashboard**: https://dashboard.stripe.com
- **API Keys**: https://dashboard.stripe.com/test/apikeys
- **Webhooks**: https://dashboard.stripe.com/webhooks
- **Stripe CLI Docs**: https://stripe.com/docs/stripe-cli
- **Test Cards**: https://stripe.com/docs/testing#cards
- **Webhook Events**: https://stripe.com/docs/api/events/types

---

## ❓ Troubleshooting

### "Webhook signing secret not set"
→ Add `STRIPE_WEBHOOK_SECRET` to your `.env` file

### "No signatures found matching the expected signature"
→ Make sure the secret in `.env` matches what Stripe CLI shows

### "Connection refused" in Stripe CLI
→ Make sure your backend is running on port 8000

### Webhook not triggering
→ Check Stripe CLI is running: `stripe listen --forward-to localhost:8000/api/webhooks/stripe`

### Can't find course in cart during checkout
→ Make sure you've added courses to your database and cart first

---

## 🎉 Next Steps

Once webhooks are set up:
1. Implement checkout endpoint (`POST /api/cart/checkout`)
2. Implement webhook handler (`POST /api/webhooks/stripe`)
3. Test the full flow:
   - Add course to cart
   - Checkout
   - Complete payment
   - Verify enrollment created
4. Move to enrollments API
5. Continue with Phase 3!

---

**Ready to implement the webhook handler!** 🚀
