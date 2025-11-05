# @marblepay/checkout

Hosted Checkout page built with Next.js 14.

## Status: 🚧 Not Yet Implemented

This package will be created during **Sprint 2** of development.

## What Goes Here

- Customer-facing checkout page
- QR code display
- Payment status tracking
- Real-time updates (WebSocket or polling)
- Payment instructions
- Success/failure states

## Engineering Tickets

See [ENGINEERING_TICKETS.md](../../ENGINEERING_TICKETS.md) for:
- `CHECKOUT-1`: Hosted checkout page
- `CHECKOUT-2`: WebSocket for real-time updates

## Tech Stack

- Next.js 14+
- TypeScript 5+
- TailwindCSS 3+
- QR code generation
- WebSocket client

## Getting Started (When Implemented)

```bash
cd packages/checkout
npm install
npm run dev
```

## URL Structure

- Development: http://localhost:3001/checkout/:sessionId
- Production: https://checkout.marblepay.io/checkout/:sessionId

