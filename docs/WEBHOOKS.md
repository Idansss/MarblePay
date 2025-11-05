# MarblePay Webhooks Guide

Webhooks allow you to receive real-time notifications about payment events in your MarblePay account.

---

## Overview

When an event occurs (e.g., payment confirmed, refund processed), MarblePay sends a POST request to your webhook endpoint with event details.

**Benefits**:
- Real-time updates without polling
- Reliable event delivery with automatic retries
- HMAC signature verification for security

---

## Setting Up Webhooks

### 1. Create Webhook Endpoint

Create an endpoint on your server to receive webhook POST requests:

```javascript
// Express.js example
app.post('/webhooks/marblepay', express.raw({type: 'application/json'}), (req, res) => {
  const signature = req.headers['x-signature'];
  const timestamp = req.headers['x-timestamp'];
  const payload = req.body;

  // Verify signature (see below)
  if (!verifySignature(payload, signature, timestamp)) {
    return res.status(400).send('Invalid signature');
  }

  const event = JSON.parse(payload);

  // Handle event
  switch (event.type) {
    case 'payment.confirmed':
      handlePaymentConfirmed(event.data);
      break;
    case 'payment.expired':
      handlePaymentExpired(event.data);
      break;
    // ... other events
  }

  res.json({received: true});
});
```

**Important**: Return a `200` status code quickly to acknowledge receipt. Process events asynchronously.

---

### 2. Configure Webhook URL

#### Via Dashboard
1. Go to **Settings** → **Webhooks**
2. Click **Add Endpoint**
3. Enter your URL: `https://yourdomain.com/webhooks/marblepay`
4. Select events to receive (or choose "All events")
5. Save and copy your **Webhook Secret**

#### Via API
```bash
curl -X POST https://api.marblepay.io/v1/webhook_endpoints \
  -H "Authorization: Bearer mp_live_..." \
  -d url="https://yourdomain.com/webhooks/marblepay" \
  -d events[]="payment.confirmed" \
  -d events[]="payment.expired"
```

---

## Webhook Events

### Event Structure
```json
{
  "id": "evt_abc123",
  "type": "payment.confirmed",
  "createdAt": "2025-11-05T15:20:00Z",
  "data": {
    "id": "pay_xyz789",
    "object": "payment",
    "sessionId": "cs_abc123",
    "txHash": "0x8f3b7c...",
    "chain": "base",
    "asset": "USDC",
    "amount": "234.56",
    "status": "confirmed",
    "confirmations": 12,
    "confirmedAt": "2025-11-05T15:20:00Z"
  },
  "metadata": {
    "orderId": "1234"
  }
}
```

---

### Available Events

#### Checkout Events
| Event | Description |
|-------|-------------|
| `checkout.created` | Checkout session created |
| `checkout.expired` | Checkout session expired |
| `checkout.cancelled` | Checkout session cancelled |

#### Payment Events
| Event | Description |
|-------|-------------|
| `payment.pending` | Payment detected, pending confirmations |
| `payment.confirmed` | Payment confirmed on blockchain |
| `payment.expired` | Payment not received before expiry |
| `payment.underpaid` | Customer sent less than required |
| `payment.overpaid` | Customer sent more than required |

#### Refund Events
| Event | Description |
|-------|-------------|
| `refund.pending` | Refund initiated |
| `refund.processing` | Refund transaction submitted |
| `refund.completed` | Refund confirmed on blockchain |
| `refund.failed` | Refund failed |

#### Settlement Events
| Event | Description |
|-------|-------------|
| `settlement.pending` | Settlement initiated |
| `settlement.completed` | Settlement completed |
| `settlement.failed` | Settlement failed |

#### Payout Events
| Event | Description |
|-------|-------------|
| `payout.pending` | Payout initiated |
| `payout.processing` | Payout transaction submitted |
| `payout.completed` | Payout confirmed |
| `payout.failed` | Payout failed |

---

## Signature Verification

**Critical**: Always verify webhook signatures to ensure requests are from MarblePay.

### How It Works
1. MarblePay generates HMAC-SHA256 signature using your webhook secret
2. Signature is sent in `X-Signature` header
3. You compute the same signature and compare

### Verification Code

#### Node.js
```javascript
const crypto = require('crypto');

function verifySignature(payload, signature, timestamp, secret) {
  // 1. Check timestamp to prevent replay attacks (within 5 minutes)
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > 300) {
    return false;
  }

  // 2. Compute expected signature
  const signedPayload = `${timestamp}.${payload}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex');

  // 3. Compare signatures (timing-safe)
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(`sha256=${expectedSignature}`)
  );
}

// Usage
const isValid = verifySignature(
  req.body,                          // Raw body (important!)
  req.headers['x-signature'],        // Header value
  req.headers['x-timestamp'],        // Header value
  'your_webhook_secret'              // From dashboard
);
```

#### Python
```python
import hmac
import hashlib
import time

def verify_signature(payload, signature, timestamp, secret):
    # 1. Check timestamp
    if abs(time.time() - int(timestamp)) > 300:
        return False
    
    # 2. Compute expected signature
    signed_payload = f"{timestamp}.{payload}"
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        signed_payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    # 3. Compare signatures
    return hmac.compare_digest(
        signature,
        f"sha256={expected_signature}"
    )
```

#### PHP
```php
<?php
function verifySignature($payload, $signature, $timestamp, $secret) {
    // 1. Check timestamp
    if (abs(time() - $timestamp) > 300) {
        return false;
    }
    
    // 2. Compute expected signature
    $signedPayload = $timestamp . '.' . $payload;
    $expectedSignature = hash_hmac('sha256', $signedPayload, $secret);
    
    // 3. Compare signatures
    return hash_equals($signature, "sha256={$expectedSignature}");
}
?>
```

---

## Best Practices

### 1. Handle Duplicate Events
Events may be sent multiple times. Make your processing **idempotent**.

```javascript
async function handlePaymentConfirmed(payment) {
  // Check if already processed
  const existing = await db.findPayment(payment.id);
  if (existing && existing.processed) {
    console.log('Payment already processed');
    return;
  }

  // Process payment
  await fulfillOrder(payment.metadata.orderId);

  // Mark as processed
  await db.updatePayment(payment.id, {processed: true});
}
```

### 2. Return 200 Quickly
Acknowledge receipt immediately, process asynchronously:

```javascript
app.post('/webhooks/marblepay', async (req, res) => {
  // Verify signature first
  if (!verifySignature(...)) {
    return res.status(400).send('Invalid signature');
  }

  // Return 200 immediately
  res.json({received: true});

  // Process asynchronously
  const event = JSON.parse(req.body);
  processWebhookAsync(event).catch(err => {
    console.error('Webhook processing failed:', err);
    // Log to monitoring service
  });
});
```

### 3. Use Raw Body
Parse the request body yourself to preserve the exact payload for signature verification:

```javascript
// ❌ Don't use bodyParser.json() - it modifies the payload
app.use(bodyParser.json());

// ✅ Use express.raw() for webhook endpoint
app.post('/webhooks/marblepay', 
  express.raw({type: 'application/json'}), 
  handleWebhook
);
```

### 4. Log Events
Store webhook events for debugging:

```javascript
await db.webhookLogs.create({
  eventId: event.id,
  type: event.type,
  payload: event,
  processedAt: new Date(),
  success: true
});
```

### 5. Handle Failures Gracefully
```javascript
try {
  await handleEvent(event);
} catch (error) {
  console.error('Event processing failed:', error);
  // Alert monitoring system
  await alerting.notify('webhook_failed', {event, error});
  // Don't throw - still return 200 to prevent retries
}
```

---

## Retry Logic

If your endpoint returns a non-2xx status code or times out, MarblePay will retry:

| Attempt | Delay |
|---------|-------|
| 1st     | Immediate |
| 2nd     | 1 minute |
| 3rd     | 5 minutes |
| 4th     | 15 minutes |
| 5th     | 1 hour |
| 6th     | 6 hours |
| 7th+    | 24 hours |

After **7 days** of failures, the endpoint is automatically disabled.

---

## Testing Webhooks

### 1. Test Mode
Use test API keys to trigger events without real payments:

```bash
curl -X POST https://api-test.marblepay.io/v1/checkout/sessions \
  -H "Authorization: Bearer mp_test_..." \
  -d amount=250000 \
  -d currency=NGN \
  -d chain=base
```

### 2. Webhook Simulator (Dashboard)
1. Go to **Developers** → **Webhooks** → **Test**
2. Select an event type
3. Click **Send Test Event**

### 3. Local Development with ngrok
```bash
# Start ngrok tunnel
ngrok http 3000

# Copy public URL (e.g., https://abc123.ngrok.io)
# Add as webhook URL: https://abc123.ngrok.io/webhooks/marblepay
```

### 4. CLI Testing Tool
```bash
# Install MarblePay CLI
npm install -g @marblepay/cli

# Forward webhooks to localhost
marblepay listen --forward-to http://localhost:3000/webhooks/marblepay
```

---

## Debugging Failed Webhooks

### View Failed Events (Dashboard)
1. Go to **Developers** → **Webhooks**
2. Click on your endpoint
3. View **Recent Deliveries**
4. Click on failed event to see error details

### Resend Failed Events
```bash
# Via API
curl -X POST https://api.marblepay.io/v1/webhook_events/evt_abc123/resend \
  -H "Authorization: Bearer mp_live_..."
```

### View Webhook Logs
```bash
# Get recent events
curl https://api.marblepay.io/v1/webhook_events?limit=50 \
  -H "Authorization: Bearer mp_live_..."
```

---

## Security Checklist

- ✅ **Always verify signatures** before processing
- ✅ **Check timestamp** to prevent replay attacks (±5 min window)
- ✅ **Use HTTPS** for webhook endpoints
- ✅ **Keep webhook secret secure** (environment variable, not hardcoded)
- ✅ **Validate event data** (check amounts, IDs, statuses)
- ✅ **Rate limit** webhook endpoint to prevent abuse
- ✅ **Log events** for audit trail
- ✅ **Handle errors gracefully** to avoid leaking sensitive info

---

## Example: Complete Webhook Handler

```javascript
const express = require('express');
const crypto = require('crypto');

const app = express();
const WEBHOOK_SECRET = process.env.MARBLEPAY_WEBHOOK_SECRET;

// Use raw body for signature verification
app.post('/webhooks/marblepay', 
  express.raw({type: 'application/json'}), 
  async (req, res) => {
    const signature = req.headers['x-signature'];
    const timestamp = req.headers['x-timestamp'];
    const payload = req.body.toString('utf8');

    // 1. Verify signature
    if (!verifySignature(payload, signature, timestamp, WEBHOOK_SECRET)) {
      console.error('Invalid webhook signature');
      return res.status(400).json({error: 'Invalid signature'});
    }

    // 2. Parse event
    const event = JSON.parse(payload);
    console.log('Webhook received:', event.type, event.id);

    // 3. Return 200 immediately
    res.json({received: true});

    // 4. Process asynchronously
    try {
      await processEvent(event);
      await logWebhook(event, true);
    } catch (error) {
      console.error('Webhook processing error:', error);
      await logWebhook(event, false, error);
      await alertMonitoring(event, error);
    }
  }
);

function verifySignature(payload, signature, timestamp, secret) {
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp)) > 300) return false;

  const signedPayload = `${timestamp}.${payload}`;
  const expectedSignature = `sha256=${crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex')}`;

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

async function processEvent(event) {
  switch (event.type) {
    case 'payment.confirmed':
      await fulfillOrder(event.data.metadata.orderId, event.data);
      break;
    
    case 'payment.expired':
      await cancelOrder(event.data.metadata.orderId);
      break;
    
    case 'refund.completed':
      await processRefund(event.data);
      break;
    
    default:
      console.log('Unhandled event type:', event.type);
  }
}

async function fulfillOrder(orderId, payment) {
  // Check if already fulfilled
  const order = await db.orders.findOne({id: orderId});
  if (order.fulfilled) {
    console.log('Order already fulfilled:', orderId);
    return;
  }

  // Fulfill order
  await shipProduct(orderId);
  await sendConfirmationEmail(order.customerEmail);
  await db.orders.update({id: orderId}, {
    fulfilled: true,
    paymentId: payment.id,
    fulfilledAt: new Date()
  });

  console.log('Order fulfilled:', orderId);
}

app.listen(3000, () => console.log('Server running on port 3000'));
```

---

## FAQ

### Q: What if my endpoint is down during an event?
**A**: MarblePay will retry for 7 days. You can also manually resend failed events from the dashboard.

### Q: Can I have multiple webhook endpoints?
**A**: Yes, you can add multiple endpoints and configure different events for each.

### Q: Are webhooks sent in order?
**A**: No guaranteed ordering. Use `createdAt` timestamps to sequence events.

### Q: What's the request timeout?
**A**: 10 seconds. Return 200 within this time to prevent retries.

### Q: Can I test webhooks without payments?
**A**: Yes, use test mode API keys or the webhook simulator in the dashboard.

---

**Next**: [Compliance Guide](./COMPLIANCE.md) | [Security Best Practices](./SECURITY.md)

