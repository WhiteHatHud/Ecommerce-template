# 🧪 Checkout & Webhook Testing Guide

Complete guide to testing the checkout flow and Stripe webhook integration.

---

## 🎯 What We Just Built

### New Endpoints

1. **`POST /api/cart/checkout`**
   - Creates Stripe checkout session
   - Requires authentication
   - Returns checkout URL

2. **`POST /api/webhooks/stripe`**
   - Handles Stripe payment confirmations
   - Creates enrollments automatically
   - Clears user's cart

---

## ✅ Prerequisites

Before testing, ensure:

- [x] Stripe CLI installed (`brew install stripe/stripe-cli/stripe`)
- [x] Stripe CLI logged in (`stripe login`)
- [x] Webhook secret added to `.env`
- [x] Backend server running (http://localhost:8000)
- [x] Stripe CLI listener running

### Start Stripe CLI Listener

**In a new terminal:**
```bash
cd /Users/hud/Desktop/GitHubDesktop/Ecommerce-template/backend
stripe listen --forward-to localhost:8000/api/webhooks/stripe
```

Keep this terminal open while testing!

---

## 🧪 Testing Method 1: Full Manual Test

### Step 1: Create a Test Course

1. Go to http://localhost:8000/docs
2. Click **Authorize**
3. Get your JWT token from http://localhost:3000/test-token
4. Enter: `Bearer YOUR_TOKEN`
5. Set your user as admin in Clerk dashboard
6. Use `POST /api/admin/courses` to create a test course:

```json
{
  "title": "Test Course for Checkout",
  "slug": "test-checkout-course",
  "description": "Testing Stripe checkout",
  "type": "online",
  "price_cents": 5000,
  "currency": "SGD",
  "capacity": 10,
  "status": "active",
  "tags": ["test"]
}
```

7. Copy the `id` from the response

### Step 2: Add Course to Cart

Use `POST /api/cart/items`:
```json
{
  "course_id": "YOUR_COURSE_ID_HERE",
  "quantity": 1
}
```

### Step 3: Create Checkout Session

Use `POST /api/cart/checkout` (no body needed)

Response:
```json
{
  "checkout_url": "https://checkout.stripe.com/c/pay/cs_test_...",
  "session_id": "cs_test_..."
}
```

### Step 4: Complete Payment

1. Copy the `checkout_url`
2. Open it in your browser
3. Use Stripe test card:
   - **Card**: `4242 4242 4242 4242`
   - **Expiry**: `12/34` (any future date)
   - **CVC**: `123`
   - **ZIP**: `12345`
4. Click "Pay"

### Step 5: Verify Webhook

Watch your Stripe CLI terminal. You should see:
```
2025-11-29 14:30:15   --> checkout.session.completed [evt_xxxxx]
2025-11-29 14:30:15   <-- [200] POST http://localhost:8000/api/webhooks/stripe
```

✅ Payment processed: User xxx, Amount: 5000 sgd, Courses: 1

### Step 6: Verify Enrollment Created

Check your Supabase database:
```sql
SELECT * FROM enrollments ORDER BY enrolled_at DESC LIMIT 1;
```

You should see a new enrollment!

### Step 7: Verify Cart Cleared

Use `GET /api/cart` - should return empty cart

---

## 🧪 Testing Method 2: Quick Trigger Test

Test webhook handler without full checkout:

```bash
stripe trigger checkout.session.completed
```

**Note**: This won't create enrollments because the test event doesn't have valid course IDs in metadata.

---

## 🧪 Testing Method 3: cURL Test

### 1. Get JWT Token
Visit http://localhost:3000/test-token and copy your token

### 2. Set Variables
```bash
TOKEN="your_jwt_token_here"
BACKEND="http://localhost:8000"
```

### 3. Create Test Course (Admin Only)
```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "cURL Test Course",
    "slug": "curl-test-course",
    "description": "Testing with cURL",
    "type": "online",
    "price_cents": 3000,
    "currency": "SGD",
    "status": "active",
    "tags": ["test"]
  }' \
  $BACKEND/api/admin/courses
```

Save the course ID from response.

### 4. Add to Cart
```bash
COURSE_ID="your_course_id_here"

curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"course_id\": \"$COURSE_ID\", \"quantity\": 1}" \
  $BACKEND/api/cart/items
```

### 5. Create Checkout
```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  $BACKEND/api/cart/checkout
```

### 6. Open Checkout URL
Copy the `checkout_url` from response and open in browser.

---

## 🔍 What to Verify

### ✅ Checkout Endpoint (`POST /api/cart/checkout`)

**Should Work:**
- ✅ Returns 200 with valid cart
- ✅ Returns checkout URL and session ID
- ✅ Checkout URL opens in browser
- ✅ Displays correct course name and price
- ✅ Shows PayNow option (for SGD)

**Should Fail:**
- ❌ Empty cart → 400 "Cart is empty"
- ❌ No authentication → 403 Forbidden
- ❌ Free courses only → 400 "Cart only contains free courses"
- ❌ Invalid course in cart → 404 "Course not found"

### ✅ Webhook Endpoint (`POST /api/webhooks/stripe`)

**After Successful Payment:**
- ✅ Webhook receives event from Stripe
- ✅ Returns 200 status
- ✅ Creates payment record in database
- ✅ Creates enrollment for each course
- ✅ Clears user's cart
- ✅ Console shows: "✅ Payment processed: User xxx..."

**Security:**
- ✅ Rejects invalid signatures
- ✅ Only processes valid Stripe events

---

## 🐛 Troubleshooting

### Issue: "Cart is empty"
**Fix**: Add courses to cart first using `POST /api/cart/items`

### Issue: "Stripe webhook secret not configured"
**Fix**:
1. Run `stripe listen --forward-to localhost:8000/api/webhooks/stripe`
2. Copy the `whsec_...` from output
3. Add to `backend/.env`: `STRIPE_WEBHOOK_SECRET=whsec_...`
4. Restart backend server

### Issue: Webhook shows "Invalid signature"
**Fix**: Make sure the webhook secret in `.env` matches what Stripe CLI shows

### Issue: Checkout URL not working
**Fix**: Check `FRONTEND_URL` in config is correct (should be http://localhost:3000)

### Issue: No enrollment created
**Check**:
1. Stripe CLI shows 200 response
2. Check backend logs for errors
3. Verify course IDs in checkout session metadata
4. Check Supabase payments and enrollments tables

### Issue: "Course not found or inactive"
**Fix**:
1. Verify course exists in database
2. Verify course status is "active"
3. Check course ID is correct UUID

---

## 📊 Database Verification

### Check Payment Record
```sql
SELECT * FROM payments
WHERE user_id = 'YOUR_USER_ID'
ORDER BY created_at DESC
LIMIT 1;
```

Should show:
- `status`: "completed"
- `provider`: "stripe"
- `amount_cents`: Total amount
- `metadata`: Contains course_ids

### Check Enrollments
```sql
SELECT e.*, c.title as course_title
FROM enrollments e
JOIN courses c ON e.course_id = c.id
WHERE e.user_id = 'YOUR_USER_ID'
ORDER BY e.enrolled_at DESC;
```

Should show new enrollment with `status`: "active"

### Check Cart Cleared
```sql
SELECT * FROM cart_items
WHERE user_id = 'YOUR_USER_ID';
```

Should return 0 rows

---

## 🎯 Success Criteria

**Checkout & Webhook Integration is Working When:**

- [x] User can create checkout session
- [x] Checkout URL opens and shows correct details
- [x] Test payment completes successfully
- [x] Stripe CLI shows webhook delivered (200)
- [x] Backend logs show "✅ Payment processed"
- [x] Payment record created in database
- [x] Enrollment created for each course
- [x] Cart is cleared after payment
- [x] Webhook rejects invalid signatures

---

## 🔐 Security Notes

### Webhook Signature Verification

The webhook handler verifies ALL webhooks using:
```python
stripe.Webhook.construct_event(
    payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
)
```

This ensures webhooks actually come from Stripe, not attackers.

### Never Skip This

❌ **Don't do this:**
```python
# BAD - No verification!
@router.post("/stripe")
async def stripe_webhook(data: dict):
    # Process data without verification
```

✅ **Always do this:**
```python
# GOOD - Verifies signature
@router.post("/stripe")
async def stripe_webhook(request: Request, stripe_signature: str = Header(...)):
    payload = await request.body()
    event = stripe.Webhook.construct_event(
        payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
    )
    # Now safe to process
```

---

## 📚 Next Steps

After verifying checkout works:

1. **Test Error Cases**
   - Empty cart
   - Expired cards
   - Insufficient funds
   - Invalid signatures

2. **Move to Enrollments API**
   - Implement `GET /api/enrollments/me`
   - Implement `GET /api/enrollments/{id}`
   - Implement calendar download

3. **Continue Phase 3**
   - Admin session management
   - Donations
   - FAQ chatbot

---

## 📖 Reference

### Test Cards
| Card Number | Result |
|-------------|--------|
| `4242 4242 4242 4242` | ✅ Success |
| `4000 0025 0000 3155` | ✅ Success (requires auth) |
| `4000 0000 0000 9995` | ❌ Declined |
| `4000 0000 0000 0069` | ❌ Expired card |

### Webhook Events
- `checkout.session.completed` - Checkout successful
- `checkout.session.async_payment_succeeded` - Async payment succeeded
- `checkout.session.async_payment_failed` - Async payment failed

### Endpoints
- `POST /api/cart/checkout` - Create checkout session
- `POST /api/webhooks/stripe` - Stripe webhook handler
- `POST /api/cart/items` - Add to cart
- `GET /api/cart` - View cart

---

**Ready to test!** 🚀

Start Stripe CLI listener and try your first checkout!
