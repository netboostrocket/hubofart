// PayPal Server-Side Client
import { client, orders } from '@paypal/paypal-server-sdk';

if (!process.env.PAYPAL_CLIENT_ID) {
  throw new Error('PAYPAL_CLIENT_ID is not defined in environment variables');
}

if (!process.env.PAYPAL_CLIENT_SECRET) {
  throw new Error('PAYPAL_CLIENT_SECRET is not defined in environment variables');
}

// Determine environment
const environment =
  process.env.PAYPAL_MODE === 'live' ? 'production' : 'sandbox';

// Initialize PayPal client
export const paypalClient = client({
  clientCredentialsAuthCredentials: {
    oAuthClientId: process.env.PAYPAL_CLIENT_ID,
    oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET,
  },
  timeout: 0,
  environment,
  logging: {
    logLevel: 'info',
    logRequest: { logBody: true },
    logResponse: { logHeaders: true },
  },
});

// Create orders controller
export const ordersController = new orders.OrdersController(paypalClient);

// Helper function to format amount for PayPal
export function formatAmountForPayPal(amount: number): string {
  return amount.toFixed(2);
}
