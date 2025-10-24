# Stripe Payment Integration Guide

## Overview

The HubOfArt platform now includes full Stripe payment integration for processing credit card payments. This guide will walk you through setting up and testing Stripe payments.

## Features Implemented

- ✅ **Payment Intent API** - Create payment intents for orders
- ✅ **Stripe Elements** - Beautiful, secure payment form
- ✅ **Webhook Handler** - Automatic order creation on successful payment
- ✅ **Error Handling** - Comprehensive error messages and retry logic
- ✅ **Order Management** - Automatic cart clearing and order creation
- ✅ **Metadata Tracking** - Store order details in payment metadata
- ✅ **Refund Support** - Handle refunds via webhooks

## Files Created

### API Routes
- `src/app/api/payment/create-intent/route.ts` - Creates Stripe PaymentIntent
- `src/app/api/payment/webhook/route.ts` - Handles Stripe webhook events

### Components
- `src/components/payment/StripeCheckoutForm.tsx` - Payment form with Stripe Elements
- `src/components/payment/StripePaymentWrapper.tsx` - Wrapper that loads Stripe and creates payment intent

### Library
- `src/lib/stripe.ts` - Stripe server-side client initialization

### Updated Files
- `src/app/checkout/page.tsx` - Integrated Stripe payment flow
- `.env.local` - Added NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

---

## Setup Instructions

### Step 1: Get Stripe API Keys

1. **Create or log in to Stripe account:**
   - Go to https://dashboard.stripe.com
   - Create a free account if you don't have one

2. **Get your test API keys:**
   - Navigate to **Developers → API keys**
   - Copy the **Publishable key** (starts with `pk_test_`)
   - Click "Reveal test key" and copy the **Secret key** (starts with `sk_test_`)

3. **Update `.env.local` with your keys:**
   ```bash
   # Stripe Payment Processing
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_YOUR_KEY_HERE"
   STRIPE_SECRET_KEY="sk_test_YOUR_KEY_HERE"
   STRIPE_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET_HERE"  # We'll get this in Step 2
   ```

### Step 2: Set Up Stripe Webhooks

Webhooks allow Stripe to notify your server when payments succeed or fail.

#### Option A: Local Development with Stripe CLI (Recommended)

1. **Install Stripe CLI:**
   ```bash
   # On macOS (via Homebrew)
   brew install stripe/stripe-cli/stripe

   # On Linux
   wget -O- https://github.com/stripe/stripe-cli/releases/latest/download/stripe_linux_x86_64.tar.gz | tar -xz
   sudo mv stripe /usr/local/bin

   # On Windows (via Scoop)
   scoop install stripe
   ```

2. **Login to Stripe CLI:**
   ```bash
   stripe login
   ```
   This will open a browser to authorize the CLI.

3. **Forward webhooks to your local server:**
   ```bash
   stripe listen --forward-to localhost:3000/api/payment/webhook
   ```

   This will output a webhook signing secret like:
   ```
   > Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx
   ```

4. **Copy the webhook secret** and update `.env.local`:
   ```bash
   STRIPE_WEBHOOK_SECRET="whsec_YOUR_SECRET_FROM_CLI"
   ```

5. **Keep the CLI running** in a separate terminal while testing

#### Option B: Production Webhooks

1. Go to **Stripe Dashboard → Developers → Webhooks**
2. Click **Add endpoint**
3. Enter your production URL: `https://yourdomain.com/api/payment/webhook`
4. Select events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copy the **Signing secret** and add to production environment variables

### Step 3: Restart Development Server

After updating environment variables, restart your Next.js server:

```bash
# Stop the server (Ctrl+C) and restart
npm run dev
```

---

## Testing the Integration

### Test Card Numbers

Stripe provides test card numbers for different scenarios:

| Card Number | Scenario |
|-------------|----------|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0025 0000 3155` | Requires authentication (3D Secure) |
| `4000 0000 0000 9995` | Payment declined (insufficient funds) |
| `4000 0000 0000 0002` | Card declined (generic decline) |
| `4000 0000 0000 9987` | Card declined (lost card) |

**For all test cards:**
- Use any future expiry date (e.g., `12/25`)
- Use any 3-digit CVV (e.g., `123`)
- Use any billing ZIP code (e.g., `12345`)

### Test Workflow

1. **Add items to cart:**
   ```
   http://localhost:3000/products
   ```
   - Browse products
   - Select size and add to cart

2. **Proceed to checkout:**
   ```
   http://localhost:3000/checkout
   ```

3. **Fill shipping information:**
   - Enter name, email, address
   - Click "Continue to Payment"

4. **Complete payment:**
   - Select "Credit Card" option
   - Wait for Stripe Elements to load
   - Enter test card: `4242 4242 4242 4242`
   - Enter expiry: `12/25`
   - Enter CVV: `123`
   - Click "Pay $XX.XX"

5. **Verify success:**
   - Should redirect to `/checkout/success`
   - Cart should be cleared
   - Order should appear in account dashboard

6. **Check webhook received:**
   - In Stripe CLI terminal, you should see:
     ```
     payment_intent.succeeded [evt_xxxxx]
     ```

7. **Verify order created:**
   - Go to `http://localhost:3000/account/orders`
   - Your order should appear with status "Processing"

---

## Payment Flow

### 1. User Submits Shipping Info
- Shipping form validated
- Moves to payment step

### 2. Payment Intent Created
- `StripePaymentWrapper` calls `/api/payment/create-intent`
- Server creates PaymentIntent with:
  - Amount in cents
  - User metadata
  - Order details
  - Shipping/billing addresses

### 3. Stripe Elements Displayed
- Stripe.js loads payment form
- User enters card details
- Client-side validation

### 4. Payment Confirmation
- `StripeCheckoutForm` calls `stripe.confirmPayment()`
- Stripe processes payment
- Returns payment status

### 5. Webhook Received
- Stripe sends `payment_intent.succeeded` event
- `/api/payment/webhook` receives event
- Verifies webhook signature
- Creates order in database
- Clears user's cart

### 6. Success Redirect
- User redirected to `/checkout/success`
- Order confirmation displayed

---

## API Reference

### POST /api/payment/create-intent

Creates a Stripe PaymentIntent for an order.

**Authentication:** Required (NextAuth session)

**Request Body:**
```json
{
  "amount": 125.50,
  "currency": "usd",
  "orderDetails": {
    "itemCount": 3,
    "subtotal": 110.00,
    "shippingCost": 15.00,
    "tax": 0.50,
    "total": 125.50
  },
  "shippingAddress": {
    "firstName": "John",
    "lastName": "Doe",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001"
  },
  "billingAddress": { /* same structure */ }
}
```

**Response:**
```json
{
  "clientSecret": "pi_xxxxx_secret_xxxxx",
  "paymentIntentId": "pi_xxxxx",
  "amount": 12550
}
```

**Error Response:**
```json
{
  "error": "Invalid amount"
}
```

### POST /api/payment/webhook

Handles Stripe webhook events.

**Authentication:** Webhook signature verification

**Events Handled:**
- `payment_intent.succeeded` - Creates order, clears cart
- `payment_intent.payment_failed` - Logs failure
- `charge.refunded` - Marks order as refunded

**Response:**
```json
{
  "received": true
}
```

---

## Security Considerations

### 1. API Keys
- ✅ Secret key stored in `.env.local` (not committed to git)
- ✅ Publishable key prefixed with `NEXT_PUBLIC_` for client-side use
- ❌ Never expose secret key to client-side code

### 2. Webhook Signature Verification
- ✅ All webhooks verify signature using `STRIPE_WEBHOOK_SECRET`
- ✅ Rejects requests with invalid signatures
- ❌ Never skip signature verification in production

### 3. Amount Validation
- ✅ Payment intent created server-side with validated amount
- ✅ Cannot be manipulated by client
- ❌ Never trust client-provided amounts

### 4. Idempotency
- ✅ Stripe automatically handles duplicate payment intents
- ✅ Webhook events include idempotency key
- ✅ Database transactions ensure order created once

---

## Troubleshooting

### Issue: "Failed to initialize payment"

**Cause:** Payment intent creation failed

**Solutions:**
1. Check Stripe API keys in `.env.local`
2. Verify `STRIPE_SECRET_KEY` is correct
3. Check browser console for errors
4. Verify user is logged in (required for payment)

### Issue: "Invalid signature" in webhook

**Cause:** Webhook signature verification failed

**Solutions:**
1. Check `STRIPE_WEBHOOK_SECRET` in `.env.local`
2. If using Stripe CLI, ensure `stripe listen` is running
3. Verify webhook secret matches CLI output
4. Restart development server after updating env vars

### Issue: Payment succeeds but no order created

**Cause:** Webhook not received or failed

**Solutions:**
1. Check Stripe CLI is running (`stripe listen`)
2. Check webhook logs in terminal
3. Verify webhook endpoint is accessible
4. Check database for errors in API logs
5. Review webhook events in Stripe Dashboard

### Issue: "Stripe is not defined"

**Cause:** Stripe.js failed to load

**Solutions:**
1. Check internet connection
2. Verify `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is set
3. Check browser console for loading errors
4. Try clearing browser cache

### Issue: Cart not cleared after payment

**Cause:** Webhook handler failed to clear cart

**Solutions:**
1. Check webhook received in Stripe CLI
2. Review server logs for errors
3. Verify Prisma database connection
4. Check cart deletion query in webhook handler

---

## Monitoring and Analytics

### Stripe Dashboard

View real-time payment data:
- **Payments** - All successful/failed payments
- **Customers** - Customer profiles and history
- **Disputes** - Chargebacks and disputes
- **Radar** - Fraud detection and prevention

### Webhook Events

Monitor webhook delivery:
- Go to **Developers → Events**
- Filter by event type
- View request/response details
- Resend failed events

### Order Tracking

Track orders in your database:
```sql
-- Find orders by payment status
SELECT * FROM "Order" WHERE "paymentStatus" = 'PAID';

-- Find orders by Stripe payment ID
SELECT * FROM "Order" WHERE "stripePaymentIntentId" = 'pi_xxxxx';

-- Find failed payments (no order created)
-- These would be in Stripe but not your database
```

---

## Next Steps

### Immediate
- [ ] Get Stripe test API keys
- [ ] Update `.env.local` with keys
- [ ] Install Stripe CLI
- [ ] Run `stripe listen` for webhooks
- [ ] Test complete checkout flow
- [ ] Verify orders created in database

### Production Deployment
- [ ] Switch to live API keys
- [ ] Set up production webhook endpoint
- [ ] Configure webhook events in Stripe
- [ ] Set up Stripe Radar for fraud prevention
- [ ] Enable 3D Secure for additional security
- [ ] Configure email receipts in Stripe
- [ ] Set up dispute notifications
- [ ] Monitor payment success rates

### Advanced Features
- [ ] Add support for multiple currencies
- [ ] Implement saved payment methods
- [ ] Add subscription billing
- [ ] Integrate Stripe Terminal for in-person payments
- [ ] Add Apple Pay / Google Pay
- [ ] Implement payment installments
- [ ] Add promo codes and coupons

---

## Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Elements](https://stripe.com/docs/payments/elements)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe Security](https://stripe.com/docs/security)

---

## Support

If you encounter issues:

1. Check Stripe logs in Dashboard
2. Review server logs for errors
3. Test with different test cards
4. Verify environment variables
5. Check Stripe CLI webhook output

For Stripe-specific issues, contact [Stripe Support](https://support.stripe.com/)

---

**Last Updated:** October 15, 2025
**Stripe Integration:** ✅ Complete
**Status:** Ready for Testing
