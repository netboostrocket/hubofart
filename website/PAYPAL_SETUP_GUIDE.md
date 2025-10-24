# PayPal Payment Integration Guide

## Overview

The HubOfArt platform now includes full PayPal payment integration alongside Stripe. This guide will walk you through setting up and testing PayPal payments.

## Features Implemented

- ✅ **Create Order API** - Create PayPal orders with full order details
- ✅ **Capture Order API** - Capture payment after user approval
- ✅ **PayPal Button** - Official PayPal React button component
- ✅ **Error Handling** - Comprehensive error messages and retry logic
- ✅ **Order Management** - Automatic cart clearing and order creation
- ✅ **Shipping Integration** - Seamless address handling
- ✅ **Responsive UI** - Mobile-friendly payment flow

## Files Created

### API Routes
- `src/app/api/payment/paypal/create-order/route.ts` - Creates PayPal order
- `src/app/api/payment/paypal/capture-order/route.ts` - Captures payment after approval

### Components
- `src/components/payment/PayPalButton.tsx` - PayPal button with full integration
- `src/components/payment/PayPalWrapper.tsx` - PayPalScriptProvider wrapper

### Library
- `src/lib/paypal.ts` - PayPal server-side client initialization

### Updated Files
- `src/app/checkout/page.tsx` - Integrated PayPal payment flow
- `.env.local` - Added NEXT_PUBLIC_PAYPAL_CLIENT_ID

---

## Setup Instructions

### Step 1: Create PayPal Developer Account

1. **Go to PayPal Developer Portal:**
   - Visit https://developer.paypal.com/
   - Click "Log In" and use your PayPal account
   - If you don't have a PayPal account, create one first

2. **Access the Dashboard:**
   - After login, you'll be in the Developer Dashboard
   - This is where you'll create sandbox and live apps

### Step 2: Create Sandbox App

1. **Navigate to Apps & Credentials:**
   - Click "Apps & Credentials" in the top menu
   - Make sure you're on the "Sandbox" tab

2. **Create New App:**
   - Click "Create App"
   - Enter app name (e.g., "HubOfArt Sandbox")
   - Select "Merchant" as the app type
   - Click "Create App"

3. **Get API Credentials:**
   - You'll see your **Client ID** and **Secret**
   - Copy both credentials

4. **Update `.env.local`:**
   ```bash
   # PayPal Payment Processing
   NEXT_PUBLIC_PAYPAL_CLIENT_ID="YOUR_SANDBOX_CLIENT_ID"
   PAYPAL_CLIENT_SECRET="YOUR_SANDBOX_CLIENT_SECRET"
   PAYPAL_MODE="sandbox"
   ```

### Step 3: Create Sandbox Test Accounts

1. **Navigate to Sandbox Accounts:**
   - Click "Sandbox" → "Accounts" in the left sidebar

2. **Create Business Account (Already exists by default):**
   - This is the merchant account that receives payments
   - Note the email and password

3. **Create Personal Account:**
   - Click "Create Account"
   - Select "Personal" account type
   - Select your country
   - Click "Create"
   - Note the email and password

4. **View Account Details:**
   - Click the "..." menu next to any account
   - Select "View/Edit account"
   - You can see the email, password, and account balance

### Step 4: Restart Development Server

After updating environment variables:

```bash
# Stop the server (Ctrl+C) and restart
npm run dev
```

---

## Testing the Integration

### Test Accounts

PayPal automatically creates test accounts in your sandbox. You can use these or create new ones.

**Default Test Accounts:**
- **Business (Merchant):** Receives payments
- **Personal (Buyer):** Makes payments

### Test Workflow

1. **Add items to cart:**
   ```
   http://localhost:3000/products
   ```
   - Browse and add products

2. **Proceed to checkout:**
   ```
   http://localhost:3000/checkout
   ```

3. **Fill shipping information:**
   - Enter name, email, address
   - Click "Continue to Payment"

4. **Select PayPal:**
   - Click "PayPal" payment option
   - PayPal button will load

5. **Complete payment:**
   - Click the blue PayPal button
   - Login with sandbox **Personal** account
   - Review payment details
   - Click "Pay Now"

6. **Verify success:**
   - Should redirect to `/checkout/success`
   - Cart should be cleared
   - Order should appear in account dashboard

7. **Verify in PayPal Sandbox:**
   - Go to https://www.sandbox.paypal.com/
   - Login with **Business** account
   - Check "Activity" - payment should be there

---

## Payment Flow

### 1. User Submits Shipping Info
- Shipping form validated
- Moves to payment step
- Selects PayPal option

### 2. PayPal Order Created
- `PayPalButton` calls `/api/payment/paypal/create-order`
- Server creates PayPal order with:
  - Amount breakdown (subtotal, shipping, tax)
  - User metadata
  - Shipping address
- Returns order ID to client

### 3. PayPal Popup Opens
- PayPal SDK opens secure popup window
- User logs in with PayPal account (sandbox or live)
- Reviews payment details
- Clicks "Pay Now"

### 4. Payment Captured
- After approval, `PayPalButton` calls `/api/payment/paypal/capture-order`
- Server captures the payment
- PayPal moves money from buyer to merchant
- Returns capture details

### 5. Order Created
- Server creates order in database
- Clears user's cart
- Returns order number

### 6. Success Redirect
- User redirected to `/checkout/success`
- Order confirmation displayed

---

## API Reference

### POST /api/payment/paypal/create-order

Creates a PayPal order for checkout.

**Authentication:** Required (NextAuth session)

**Request Body:**
```json
{
  "amount": 125.50,
  "currency": "USD",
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
    "address2": "Apt 4",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "United States"
  }
}
```

**Response:**
```json
{
  "orderId": "7XY12345AB678901C",
  "status": "CREATED",
  "links": [
    {
      "href": "https://www.sandbox.paypal.com/checkoutnow?token=7XY12345AB678901C",
      "rel": "approve",
      "method": "GET"
    }
  ]
}
```

### POST /api/payment/paypal/capture-order

Captures a PayPal payment after buyer approval.

**Authentication:** Required (NextAuth session)

**Request Body:**
```json
{
  "orderId": "7XY12345AB678901C"
}
```

**Response:**
```json
{
  "success": true,
  "orderId": "7XY12345AB678901C",
  "orderNumber": "HUB1729012345678",
  "databaseOrderId": "clxyz123abc",
  "status": "COMPLETED"
}
```

---

## Production Deployment

### Step 1: Create Live App

1. **Go to Apps & Credentials:**
   - Switch to "Live" tab
   - Click "Create App"
   - Enter app name (e.g., "HubOfArt Production")
   - Select "Merchant"
   - Click "Create App"

2. **Get Live Credentials:**
   - Copy **Client ID** and **Secret**
   - These are your production credentials

3. **Update Production Environment:**
   ```bash
   NEXT_PUBLIC_PAYPAL_CLIENT_ID="YOUR_LIVE_CLIENT_ID"
   PAYPAL_CLIENT_SECRET="YOUR_LIVE_CLIENT_SECRET"
   PAYPAL_MODE="live"
   ```

### Step 2: Enable Features

In your live app settings, ensure these are enabled:
- ✅ **Accept payments** - Basic payment processing
- ✅ **Log in with PayPal** - Optional, for social login
- ✅ **Advanced Credit and Debit Card Payments** - Allow cards

### Step 3: Configure Webhooks (Optional)

For advanced order tracking:

1. **In Live App Settings:**
   - Scroll to "Webhooks"
   - Click "Add Webhook"
   - Enter your webhook URL:
     ```
     https://yourdomain.com/api/payment/paypal/webhook
     ```

2. **Select Events:**
   - `PAYMENT.CAPTURE.COMPLETED`
   - `PAYMENT.CAPTURE.DENIED`
   - `PAYMENT.CAPTURE.REFUNDED`

### Step 4: Go Live Checklist

- [ ] Replace sandbox credentials with live credentials
- [ ] Change `PAYPAL_MODE` to "live"
- [ ] Test with real PayPal account (small amount)
- [ ] Verify orders created correctly
- [ ] Set up webhook endpoint (if using)
- [ ] Monitor first few live transactions
- [ ] Set up PayPal notifications in dashboard

---

## Security Considerations

### 1. API Credentials
- ✅ Client ID can be public (`NEXT_PUBLIC_` prefix)
- ✅ Client Secret is server-side only (`.env.local`)
- ❌ Never expose client secret to browser

### 2. Order Validation
- ✅ Order created server-side with validated amounts
- ✅ Cannot be manipulated by client
- ✅ Server verifies order belongs to user before capture

### 3. Capture Verification
- ✅ Only server can capture payments
- ✅ PayPal validates order status before capture
- ✅ Database transaction ensures order created once

### 4. Address Validation
- ✅ Shipping address provided by server
- ✅ PayPal validates address format
- ❌ Consider enabling AVS (Address Verification System) in production

---

## Troubleshooting

### Issue: "PayPal Not Configured" error

**Cause:** PayPal Client ID missing

**Solutions:**
1. Check `.env.local` has `NEXT_PUBLIC_PAYPAL_CLIENT_ID`
2. Verify environment variable is correct
3. Restart development server
4. Clear browser cache

### Issue: "Failed to create PayPal order"

**Cause:** Server-side order creation failed

**Solutions:**
1. Check PayPal credentials in `.env.local`
2. Verify `PAYPAL_CLIENT_SECRET` is correct
3. Check `PAYPAL_MODE` is set to "sandbox"
4. Review server logs for detailed error
5. Ensure PayPal account is active

### Issue: PayPal popup blocked

**Cause:** Browser blocking popups

**Solutions:**
1. Allow popups for localhost
2. Click PayPal button again
3. Check browser popup blocker settings
4. Try different browser

### Issue: "Payment capture failed"

**Cause:** Order not approved or already captured

**Solutions:**
1. Ensure user completed approval in PayPal popup
2. Check PayPal sandbox dashboard for order status
3. Verify order wasn't already captured
4. Review server logs for error details

### Issue: Order created but cart not cleared

**Cause:** Database transaction failed

**Solutions:**
1. Check database connection
2. Review Prisma logs
3. Verify cart deletion query
4. Check for database constraints

---

## Sandbox vs Live

### Sandbox (Testing)
- **URL:** https://www.sandbox.paypal.com
- **Use for:** Development and testing
- **Money:** Fake money, no real transactions
- **Accounts:** Test accounts from PayPal Developer portal
- **Free:** No fees, unlimited testing

### Live (Production)
- **URL:** https://www.paypal.com
- **Use for:** Real customer payments
- **Money:** Real money, real transactions
- **Accounts:** Real PayPal accounts
- **Fees:** Standard PayPal transaction fees apply

**PayPal Fees (US):**
- Domestic: 2.9% + $0.30 per transaction
- International: 4.4% + fixed fee
- No monthly fees

---

## Monitoring and Analytics

### PayPal Dashboard

Monitor your transactions:

1. **Go to PayPal Dashboard:**
   - Sandbox: https://www.sandbox.paypal.com
   - Live: https://www.paypal.com

2. **View Activity:**
   - All payments received
   - Transaction details
   - Refunds and disputes

3. **Reports:**
   - Download transaction reports
   - Monthly statements
   - Tax documents

### Database Tracking

Track PayPal orders in your database:

```sql
-- Find PayPal orders
SELECT * FROM "Order" WHERE "paymentMethod" = 'PAYPAL';

-- Find orders by PayPal order ID
SELECT * FROM "Order" WHERE "paypalOrderId" = '7XY12345AB678901C';

-- Count PayPal vs Stripe payments
SELECT "paymentMethod", COUNT(*) FROM "Order" GROUP BY "paymentMethod";
```

---

## Comparison: PayPal vs Stripe

| Feature | PayPal | Stripe |
|---------|--------|--------|
| **User accounts** | Required | Not required |
| **Setup complexity** | Medium | Medium |
| **Mobile experience** | Excellent (app) | Good |
| **International** | 200+ countries | 135+ countries |
| **Fees (US)** | 2.9% + $0.30 | 2.9% + $0.30 |
| **Settlement time** | 1-3 days | 2-7 days |
| **Buyer protection** | Strong | Standard |
| **Trust factor** | Very high | High |
| **Integration ease** | Easy | Easy |

**Recommendation:** Offer both! Different customers prefer different methods.

---

## Next Steps

### Immediate
- [ ] Get PayPal sandbox credentials
- [ ] Create sandbox test accounts
- [ ] Update `.env.local` with credentials
- [ ] Test complete checkout flow
- [ ] Verify orders created in database
- [ ] Check payments in PayPal sandbox dashboard

### Production
- [ ] Switch to live credentials
- [ ] Change `PAYPAL_MODE` to "live"
- [ ] Test with real transaction (small amount)
- [ ] Monitor first few live payments
- [ ] Set up email notifications
- [ ] Review settlement reports

### Advanced
- [ ] Implement PayPal webhooks
- [ ] Add PayPal subscription billing
- [ ] Enable PayPal Credit
- [ ] Add Buy Now Pay Later options
- [ ] Implement multi-currency support
- [ ] Add PayPal invoicing
- [ ] Set up automated refunds

---

## Resources

- [PayPal Developer Portal](https://developer.paypal.com/)
- [PayPal Orders API](https://developer.paypal.com/docs/api/orders/v2/)
- [React PayPal JS SDK](https://paypal.github.io/react-paypal-js/)
- [PayPal Sandbox Guide](https://developer.paypal.com/tools/sandbox/)
- [PayPal Testing Guide](https://developer.paypal.com/api/rest/sandbox/)
- [PayPal Integration Patterns](https://developer.paypal.com/docs/checkout/standard/integrate/)

---

## Support

If you encounter issues:

1. Check PayPal sandbox dashboard
2. Review server console logs
3. Verify environment variables
4. Test with different sandbox accounts
5. Check network tab for API errors

For PayPal-specific issues, contact [PayPal Developer Support](https://developer.paypal.com/support/)

---

**Last Updated:** October 15, 2025
**PayPal Integration:** ✅ Complete
**Status:** Ready for Testing
