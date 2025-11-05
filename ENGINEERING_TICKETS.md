# MarblePay Engineering Tickets & Milestones

## Overview

This document breaks down the MVP into **actionable engineering tickets** organized by sprint. Ready to import into Jira, Linear, or GitHub Projects.

**Timeline**: 6-8 weeks (3-4 two-week sprints)
**Team**: 2 engineers + 1 founder

---

## 🗓️ Sprint Structure

### Sprint 0: Setup (Week 1)
**Goal**: Development environment ready, first commit pushed

### Sprint 1: Authentication & Core Infrastructure (Week 2-3)
**Goal**: Merchant can sign up, login, and get API keys

### Sprint 2: Payment Processing (Week 4-5)
**Goal**: End-to-end payment flow works on testnet

### Sprint 3: Webhooks & Settlements (Week 6)
**Goal**: Webhooks delivered, settlements requested (manual)

### Sprint 4: Compliance & Polish (Week 7-8)
**Goal**: Production-ready MVP with compliance checks

---

## 🚀 SPRINT 0: Setup & Infrastructure (Week 1)

### Milestone: Development Environment Ready

---

### **SETUP-1**: Repository Structure
**Type**: Task
**Priority**: P0
**Assignee**: Lead Engineer
**Story Points**: 2

**Description**:
Set up monorepo structure with backend (NestJS), frontend (Next.js), and shared packages.

**Acceptance Criteria**:
- [ ] Repository created on GitHub
- [ ] Monorepo structure using npm workspaces
- [ ] README with setup instructions
- [ ] .gitignore configured
- [ ] Initial package.json files created

**Technical Details**:
```
marblepay/
├── packages/
│   ├── api/          # NestJS backend
│   ├── web/          # Next.js merchant dashboard
│   ├── checkout/     # Next.js hosted checkout
│   └── shared/       # Shared types
├── package.json      # Root workspace config
└── README.md
```

---

### **SETUP-2**: Database Setup
**Type**: Task
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Set up PostgreSQL database with initial schema and migrations.

**Acceptance Criteria**:
- [ ] PostgreSQL 15 running locally (Docker)
- [ ] TypeORM configured in NestJS
- [ ] Migration system set up
- [ ] Initial schema design document created
- [ ] Seed data script for local development

**Schema (Initial)**:
```sql
-- Core tables for MVP
users
merchants
api_keys
checkout_sessions
payments
transactions
wallet_addresses
webhook_events
audit_logs
```

---

### **SETUP-3**: AWS Infrastructure
**Type**: Task
**Priority**: P0
**Assignee**: DevOps/Founder
**Story Points**: 5

**Description**:
Provision AWS infrastructure for dev, staging, and production environments.

**Acceptance Criteria**:
- [ ] AWS account created
- [ ] VPC and subnets configured
- [ ] RDS PostgreSQL instance created (staging + prod)
- [ ] ElastiCache Redis instance created
- [ ] S3 buckets created (documents, exports)
- [ ] AWS KMS keys created (encryption)
- [ ] IAM roles and policies configured
- [ ] Terraform scripts created

**Environments**:
- **Development**: Local Docker
- **Staging**: AWS (minimal resources)
- **Production**: AWS (production-grade)

---

### **SETUP-4**: CI/CD Pipeline
**Type**: Task
**Priority**: P0
**Assignee**: DevOps/Founder
**Story Points**: 3

**Description**:
Set up GitHub Actions for automated testing and deployment.

**Acceptance Criteria**:
- [ ] GitHub Actions workflow for tests
- [ ] GitHub Actions workflow for staging deploy
- [ ] GitHub Actions workflow for production deploy (manual trigger)
- [ ] Docker images built and pushed to ECR
- [ ] Automated migrations on deploy

**Workflows**:
- `.github/workflows/test.yml` - Run on every PR
- `.github/workflows/deploy-staging.yml` - Deploy on merge to main
- `.github/workflows/deploy-production.yml` - Manual trigger

---

### **SETUP-5**: Monitoring Setup
**Type**: Task
**Priority**: P1
**Assignee**: Backend Engineer
**Story Points**: 2

**Description**:
Set up basic monitoring and logging infrastructure.

**Acceptance Criteria**:
- [ ] Winston logger configured
- [ ] Sentry account created for error tracking
- [ ] CloudWatch logs configured
- [ ] Health check endpoint created (`GET /health`)
- [ ] Basic Grafana dashboard (optional for MVP)

---

## 🔐 SPRINT 1: Authentication & Merchant Management (Week 2-3)

### Milestone: Merchant Can Sign Up and Get API Keys

---

### **AUTH-1**: User Registration
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 5

**Description**:
Implement user registration with email verification.

**Acceptance Criteria**:
- [ ] POST /auth/register endpoint
- [ ] Email validation (format, uniqueness)
- [ ] Password hashing with bcrypt (12 rounds)
- [ ] Email verification token generated
- [ ] Verification email sent via SendGrid
- [ ] POST /auth/verify-email endpoint
- [ ] User marked as verified in database

**API Contract**:
```typescript
POST /v1/auth/register
Body: {
  email: string;
  password: string; // min 8 chars, 1 uppercase, 1 number
  businessName: string;
}
Response: {
  message: "Verification email sent"
}

POST /v1/auth/verify-email
Body: {
  token: string;
}
Response: {
  message: "Email verified"
}
```

---

### **AUTH-2**: User Login & JWT
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Implement login with JWT token generation.

**Acceptance Criteria**:
- [ ] POST /auth/login endpoint
- [ ] Verify email + password
- [ ] Generate JWT (15min expiry)
- [ ] Generate refresh token (7 days)
- [ ] Return both tokens
- [ ] POST /auth/refresh endpoint for token refresh

**API Contract**:
```typescript
POST /v1/auth/login
Body: {
  email: string;
  password: string;
}
Response: {
  accessToken: string; // JWT
  refreshToken: string;
  expiresIn: 900; // seconds
}
```

---

### **AUTH-3**: API Key Management
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 5

**Description**:
Implement API key generation, storage, and validation.

**Acceptance Criteria**:
- [ ] POST /api-keys endpoint (authenticated)
- [ ] Generate random API key (32 bytes)
- [ ] Prefix: `mp_test_` or `mp_live_`
- [ ] Hash key with bcrypt before storing
- [ ] Return raw key only once (show warning)
- [ ] GET /api-keys endpoint (list keys, show last 4 chars only)
- [ ] DELETE /api-keys/:id endpoint (revoke key)
- [ ] API key authentication guard for protected endpoints

**Database**:
```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY,
  merchant_id UUID REFERENCES merchants(id),
  key_hash VARCHAR(255) NOT NULL,
  prefix VARCHAR(10) NOT NULL, -- mp_test_ or mp_live_
  last_four VARCHAR(4) NOT NULL,
  mode VARCHAR(10) NOT NULL, -- 'test' or 'live'
  created_at TIMESTAMP DEFAULT NOW(),
  last_used_at TIMESTAMP,
  revoked_at TIMESTAMP
);
```

---

### **AUTH-4**: Merchant Profile
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Basic merchant profile CRUD operations.

**Acceptance Criteria**:
- [ ] GET /merchants/me endpoint (authenticated)
- [ ] PUT /merchants/me endpoint (update profile)
- [ ] Merchant table includes: business_name, email, country, kyb_status
- [ ] Default KYB status: 'PENDING'

---

### **WEB-1**: Login & Registration UI
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 5

**Description**:
Build login and registration pages.

**Acceptance Criteria**:
- [ ] `/login` page with form (email, password)
- [ ] `/register` page with form (email, password, business name)
- [ ] Form validation (client-side)
- [ ] Error handling (display API errors)
- [ ] Success states (redirect to dashboard)
- [ ] `/verify-email` page (shows success/error based on token)

**Tech Stack**:
- Next.js 14 (App Router)
- React Hook Form for forms
- Zod for validation
- TailwindCSS for styling

---

### **WEB-2**: Dashboard Layout
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 3

**Description**:
Create basic dashboard layout with navigation.

**Acceptance Criteria**:
- [ ] Dashboard layout component (sidebar + header)
- [ ] Navigation menu: Overview, Transactions, API Keys, Settings
- [ ] User menu (logout, profile)
- [ ] Protected routes (redirect to login if not authenticated)
- [ ] API client with JWT interceptor

---

### **WEB-3**: API Keys Page
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 3

**Description**:
Build API keys management page.

**Acceptance Criteria**:
- [ ] List existing API keys (show last 4 digits only)
- [ ] "Generate New Key" button
- [ ] Modal to show full key (copy to clipboard)
- [ ] Warning: "Save this key, you won't see it again"
- [ ] "Revoke" button for each key
- [ ] Test/Live mode toggle

---

## 💳 SPRINT 2: Payment Processing (Week 4-5)

### Milestone: End-to-End Payment Works on Testnet

---

### **PAY-1**: Checkout Session API
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 8

**Description**:
Implement checkout session creation with quote calculation.

**Acceptance Criteria**:
- [ ] POST /checkout/sessions endpoint
- [ ] Validate input (amount, currency, chain)
- [ ] Fetch USDC price from CoinGecko
- [ ] Calculate USDC amount
- [ ] Assign address from pool
- [ ] Lock quote in Redis (15min TTL)
- [ ] Generate QR code (address + amount)
- [ ] Set expiry (15min from now)
- [ ] Return session object

**API Contract**:
```typescript
POST /v1/checkout/sessions
Headers: {
  Authorization: Bearer {api_key}
}
Body: {
  amount: number; // in smallest unit (e.g., kobo for NGN)
  currency: 'NGN' | 'USD';
  chain: 'base';
  description: string;
  metadata?: Record<string, any>;
}
Response: {
  id: string; // cs_...
  status: 'pending';
  amount: number;
  currency: string;
  payTo: {
    chain: 'base';
    asset: 'USDC';
    address: string; // 0x...
    amount: string; // USDC amount
    qrCode: string; // data:image/png;base64,...
  };
  expiresAt: string; // ISO timestamp
  hostedCheckoutUrl: string;
  createdAt: string;
}
```

---

### **PAY-2**: Address Pool Management
**Type**: Feature
**Priority**: P0
**Assignee**: Blockchain Engineer
**Story Points**: 5

**Description**:
Pre-generate addresses and manage assignment.

**Acceptance Criteria**:
- [ ] Script to generate 1,000 addresses from HD wallet
- [ ] Store addresses in database with 'used' flag
- [ ] Function to assign next unused address
- [ ] Mark address as used after assignment
- [ ] Alert if <100 unused addresses remain

**Implementation**:
```typescript
// Use ethers.js HDNodeWallet
const mnemonic = process.env.HD_WALLET_MNEMONIC;
const wallet = ethers.HDNodeWallet.fromMnemonic(mnemonic);

for (let i = 0; i < 1000; i++) {
  const child = wallet.derivePath(`m/44'/60'/0'/0/${i}`);
  // Store child.address and encrypted child.privateKey
}
```

**Security**:
- HD wallet mnemonic in AWS Secrets Manager
- Private keys encrypted at rest
- Only decrypt when needed for settlements

---

### **PAY-3**: Transaction Monitoring
**Type**: Feature
**Priority**: P0
**Assignee**: Blockchain Engineer
**Story Points**: 8

**Description**:
Monitor blockchain for incoming payments to assigned addresses.

**Acceptance Criteria**:
- [ ] Background job polling every 5 seconds
- [ ] Fetch latest block from Base via Infura/Alchemy
- [ ] Query USDC Transfer events for assigned addresses
- [ ] Parse event logs to extract: from, to, amount
- [ ] Match to pending checkout sessions
- [ ] Verify amount matches expected (within 1% tolerance)
- [ ] Update session status to 'paid'
- [ ] Start confirmation tracking

**Technical Implementation**:
```typescript
// Polling loop
setInterval(async () => {
  const latestBlock = await provider.getBlockNumber();
  const fromBlock = await redis.get('last_processed_block') || latestBlock - 10;
  
  const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, provider);
  
  const filter = usdcContract.filters.Transfer(null, null); // All transfers
  const events = await usdcContract.queryFilter(filter, fromBlock, latestBlock);
  
  for (const event of events) {
    const { from, to, value } = event.args;
    
    // Check if 'to' address is one of ours
    const session = await findSessionByAddress(to);
    if (session && session.status === 'pending') {
      await handlePaymentDetected(session, event);
    }
  }
  
  await redis.set('last_processed_block', latestBlock);
}, 5000);
```

---

### **PAY-4**: Confirmation Tracking
**Type**: Feature
**Priority**: P0
**Assignee**: Blockchain Engineer
**Story Points**: 3

**Description**:
Track confirmations and update status when threshold met.

**Acceptance Criteria**:
- [ ] After payment detected, track confirmation count
- [ ] Required confirmations: 2 (Base is fast)
- [ ] Update payment record with current confirmations
- [ ] When confirmations >= 2, update status to 'confirmed'
- [ ] Emit webhook event

**Implementation**:
```typescript
async function trackConfirmations(payment: Payment) {
  const currentBlock = await provider.getBlockNumber();
  const confirmations = currentBlock - payment.blockNumber;
  
  await db.payments.update(payment.id, { confirmations });
  
  if (confirmations >= REQUIRED_CONFIRMATIONS) {
    await db.payments.update(payment.id, { status: 'confirmed' });
    await webhooks.emit('payment.confirmed', payment);
  }
}
```

---

### **PAY-5**: Quote Engine
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Fetch crypto prices and calculate amounts.

**Acceptance Criteria**:
- [ ] Fetch USDC price from CoinGecko API
- [ ] Cache price in Redis (30s TTL)
- [ ] Calculate USDC amount: `amountUSD / usdcPrice`
- [ ] Add network fee (fixed $0.05 for Base)
- [ ] Lock quote in Redis with session ID
- [ ] Quote expires after 15 minutes

---

### **CHECKOUT-1**: Hosted Checkout Page
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 8

**Description**:
Build hosted checkout page for customers to pay.

**Acceptance Criteria**:
- [ ] Route: `/checkout/:sessionId`
- [ ] Fetch session details from API
- [ ] Display: merchant name, amount (NGN + USDC), description
- [ ] Display: QR code (scannable with mobile wallet)
- [ ] Display: wallet address (with copy button)
- [ ] Display: countdown timer (15min)
- [ ] Real-time status updates via WebSocket or polling
- [ ] Show success state when payment confirmed
- [ ] Show expired state if timer runs out
- [ ] Redirect to merchant's URL on success (if provided)

**UI Sections**:
1. Header: Merchant logo + name
2. Payment details: Amount breakdown
3. QR code + address
4. Timer
5. Instructions: "Send exactly X USDC to this address"
6. Status indicator
7. Footer: Powered by MarblePay

---

### **CHECKOUT-2**: WebSocket for Real-Time Updates
**Type**: Feature
**Priority**: P1
**Assignee**: Backend Engineer
**Story Points**: 5

**Description**:
WebSocket connection for real-time payment status updates.

**Acceptance Criteria**:
- [ ] WebSocket endpoint: `ws://api.../v1/checkout/:sessionId/ws`
- [ ] Client connects on page load
- [ ] Server pushes status updates when payment detected
- [ ] Server pushes when confirmations increase
- [ ] Server pushes final 'confirmed' status
- [ ] Client updates UI without refresh

**Alternative** (simpler for MVP):
- Polling every 5 seconds instead of WebSocket
- Good enough for MVP, optimize later

---

## 🪝 SPRINT 3: Webhooks & Settlements (Week 6)

### Milestone: Webhooks Delivered, Settlements Requested

---

### **WEBHOOK-1**: Webhook Delivery Engine
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 5

**Description**:
Implement webhook delivery with retry logic.

**Acceptance Criteria**:
- [ ] Webhook queue (Redis or database)
- [ ] Background job processing queue
- [ ] Generate HMAC signature (SHA256)
- [ ] POST to merchant's webhook URL
- [ ] Retry logic: 3 attempts (1min, 5min, 15min delays)
- [ ] Store delivery status in database
- [ ] Timeout: 10 seconds per attempt

**Implementation**:
```typescript
async function deliverWebhook(event: WebhookEvent) {
  const merchant = await db.merchants.findOne({ id: event.merchantId });
  if (!merchant.webhookUrl) return;
  
  const payload = JSON.stringify({
    id: event.id,
    type: event.type,
    createdAt: event.createdAt,
    data: event.data
  });
  
  const signature = crypto
    .createHmac('sha256', merchant.webhookSecret)
    .update(payload)
    .digest('hex');
  
  try {
    const response = await axios.post(merchant.webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json',
        'X-Signature': `sha256=${signature}`,
        'X-Timestamp': Date.now().toString()
      },
      timeout: 10000
    });
    
    await db.webhookEvents.update(event.id, {
      status: 'delivered',
      statusCode: response.status,
      deliveredAt: new Date()
    });
  } catch (error) {
    await handleWebhookError(event, error);
  }
}
```

---

### **WEBHOOK-2**: Webhook Configuration UI
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 3

**Description**:
Allow merchants to configure webhook URL in dashboard.

**Acceptance Criteria**:
- [ ] Settings page section for webhooks
- [ ] Input field for webhook URL (validate HTTPS)
- [ ] Save button
- [ ] Test webhook button (sends test event)
- [ ] Display recent webhook deliveries (last 10)
- [ ] Show: event type, status, timestamp, status code
- [ ] Retry button for failed deliveries

---

### **SETTLEMENT-1**: Settlement Request API
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
API for merchants to request payouts.

**Acceptance Criteria**:
- [ ] GET /balance endpoint (show available USDC)
- [ ] POST /settlements endpoint
- [ ] Validate destination address (valid Ethereum address)
- [ ] Validate amount (> minimum, <= available balance)
- [ ] Create settlement record with status 'pending_approval'
- [ ] Send email to admin for manual approval
- [ ] Return settlement ID

**API Contract**:
```typescript
GET /v1/balance
Response: {
  available: {
    USDC: "1234.56"
  }
}

POST /v1/settlements
Body: {
  amount: string; // USDC amount
  destination: string; // 0x...
}
Response: {
  id: string;
  status: 'pending_approval';
  amount: string;
  destination: string;
  estimatedCompletionTime: '24-48 hours';
}
```

---

### **ADMIN-1**: Admin Dashboard
**Type**: Feature
**Priority**: P0
**Assignee**: Frontend Engineer
**Story Points**: 8

**Description**:
Build internal admin dashboard for managing merchants and settlements.

**Acceptance Criteria**:
- [ ] Admin login (separate from merchant login)
- [ ] Merchants page: list all, filter by KYB status
- [ ] Merchant details: view profile, transactions, settlements
- [ ] KYB review page: view uploaded docs, approve/reject
- [ ] Settlements page: list pending, approve button
- [ ] Transactions page: list all, filter, search
- [ ] Compliance page: flagged transactions, audit logs

**Tech**: Separate Next.js app or admin routes in main app

---

### **ADMIN-2**: Manual Settlement Flow
**Type**: Feature
**Priority**: P0
**Assignee**: Blockchain Engineer
**Story Points**: 3

**Description**:
Manual process for admin to execute settlements.

**For MVP** (fully manual):
1. Admin receives email notification
2. Admin views settlement details in admin panel
3. Admin uses MetaMask to send USDC from hot wallet
4. Admin enters transaction hash in admin panel
5. Admin clicks "Mark as Completed"
6. System updates settlement status
7. Merchant receives email notification

**Acceptance Criteria**:
- [ ] Admin can view pending settlements
- [ ] Admin can enter transaction hash
- [ ] System verifies transaction on-chain
- [ ] Settlement marked as 'completed'
- [ ] Merchant notified via email

---

## ✅ SPRINT 4: Compliance & Polish (Week 7-8)

### Milestone: Production-Ready MVP

---

### **COMPLY-1**: Sanctions Screening
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 5

**Description**:
Integrate Chainalysis (or TRM) for address screening.

**Acceptance Criteria**:
- [ ] Chainalysis API client setup
- [ ] Screen address on payment initiation
- [ ] If high risk (>70) or sanctions hit, reject payment
- [ ] Store screening result in database
- [ ] If rejected, show error to customer
- [ ] Admin can view screening results

**Implementation**:
```typescript
async function screenAddress(address: string) {
  const result = await chainalysis.screenAddress(address);
  
  await db.screeningResults.create({
    address,
    riskScore: result.risk,
    sanctionsHit: result.sanctioned,
    timestamp: new Date()
  });
  
  if (result.sanctioned || result.risk > 70) {
    throw new BadRequestException(
      'This address cannot be used for payments'
    );
  }
  
  return result;
}
```

---

### **COMPLY-2**: Audit Logging
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Comprehensive audit logging for all critical actions.

**Acceptance Criteria**:
- [ ] Log all API requests (user, endpoint, timestamp)
- [ ] Log all authentication events (login, logout, API key use)
- [ ] Log all admin actions (KYB approval, settlement approval)
- [ ] Log all payment events (created, paid, confirmed)
- [ ] Logs stored in database (audit_logs table)
- [ ] Logs queryable in admin dashboard
- [ ] Retention: 90 days for MVP (7 years for production)

---

### **COMPLY-3**: Transaction Monitoring
**Type**: Feature
**Priority**: P0
**Assignee**: Backend Engineer
**Story Points**: 3

**Description**:
Basic transaction monitoring for high-value and high-velocity.

**Acceptance Criteria**:
- [ ] Flag transactions > $50K
- [ ] Flag merchants with > 10 transactions/hour
- [ ] Store flags in database
- [ ] Admin can view flagged transactions
- [ ] Email alert to admin when flagged

---

### **DOCS-1**: API Documentation
**Type**: Task
**Priority**: P0
**Assignee**: Founder
**Story Points**: 5

**Description**:
Write comprehensive API documentation.

**Acceptance Criteria**:
- [ ] Getting Started guide
- [ ] Authentication section
- [ ] Checkout Sessions endpoint docs
- [ ] Webhooks guide with examples
- [ ] Code examples (cURL, Node.js, Python)
- [ ] Hosted on docs.marblepay.io (or similar)

---

### **DOCS-2**: Merchant Onboarding Guide
**Type**: Task
**Priority**: P0
**Assignee**: Founder
**Story Points**: 2

**Description**:
Step-by-step guide for new merchants.

**Acceptance Criteria**:
- [ ] Sign up instructions
- [ ] KYB document requirements
- [ ] API key generation
- [ ] First test payment
- [ ] Webhook setup
- [ ] Going live checklist

---

### **POLISH-1**: Error Handling
**Type**: Task
**Priority**: P0
**Assignee**: All Engineers
**Story Points**: 3

**Description**:
Improve error handling and user-facing error messages.

**Acceptance Criteria**:
- [ ] All API errors return consistent format
- [ ] User-friendly error messages (not raw DB errors)
- [ ] Validation errors include field names
- [ ] Frontend displays API errors gracefully
- [ ] Sentry capturing all unhandled exceptions

---

### **POLISH-2**: Rate Limiting
**Type**: Task
**Priority**: P1
**Assignee**: Backend Engineer
**Story Points**: 2

**Description**:
Implement rate limiting to prevent abuse.

**Acceptance Criteria**:
- [ ] Rate limit: 100 requests/minute per API key
- [ ] Rate limit: 10 requests/minute per IP (public endpoints)
- [ ] Return 429 status with Retry-After header
- [ ] Use Redis for rate limit tracking

---

### **TEST-1**: End-to-End Testing
**Type**: Task
**Priority**: P1
**Assignee**: All Engineers
**Story Points**: 5

**Description**:
Write critical path E2E tests.

**Acceptance Criteria**:
- [ ] Test: Merchant signup → verify email → login
- [ ] Test: Create API key → make API call
- [ ] Test: Create checkout → pay (testnet) → webhook
- [ ] Test: Request settlement (don't execute)
- [ ] Tests run in CI/CD

---

### **DEPLOY-1**: Production Deployment
**Type**: Task
**Priority**: P0
**Assignee**: Founder + DevOps
**Story Points**: 5

**Description**:
Deploy to production environment and configure.

**Acceptance Criteria**:
- [ ] Production database provisioned
- [ ] Production Redis provisioned
- [ ] Environment variables configured
- [ ] Domain configured (api.marblepay.io, dashboard.marblepay.io)
- [ ] SSL certificates installed
- [ ] Monitoring alerts configured
- [ ] Backup strategy verified
- [ ] Hot wallet funded with gas
- [ ] Smoke tests passed

---

## 📊 Sprint Summary

### Sprint Velocity Estimate

| Sprint | Story Points | Features | Status |
|--------|--------------|----------|--------|
| Sprint 0 | 15 pts | 5 tasks | Setup |
| Sprint 1 | 25 pts | 7 features | Auth & Core |
| Sprint 2 | 37 pts | 7 features | Payments |
| Sprint 3 | 22 pts | 4 features | Webhooks |
| Sprint 4 | 20 pts | 8 tasks | Compliance |
| **Total** | **119 pts** | **31 tickets** | |

**Assumptions**:
- 2 engineers working full-time
- Velocity: 30-40 points/sprint (2 weeks)
- Some tasks can be parallelized
- Founder handles docs, DevOps, and some tasks

---

## 🎯 Critical Path

These tickets **block** others and should be prioritized:

1. **SETUP-1, SETUP-2** → Block everything else
2. **AUTH-1, AUTH-2** → Block WEB-* tickets
3. **PAY-2** → Blocks PAY-1
4. **PAY-3** → Blocks PAY-4
5. **WEBHOOK-1** → Blocks end-to-end testing

**Parallelization Opportunities**:
- Frontend (WEB-*, CHECKOUT-*) can work in parallel with backend (AUTH-*, PAY-*)
- COMPLY-* tickets can be done in parallel with POLISH-*
- DOCS-* can be done throughout, not blocking

---

## 🚨 Risk Mitigation

### High-Risk Tickets (Complex/Uncertain)

| Ticket | Risk | Mitigation |
|--------|------|------------|
| **PAY-3** | Blockchain polling might miss transactions | Use both polling + RPC webhooks, test thoroughly |
| **WEBHOOK-1** | Retry logic could create duplicates | Make processing idempotent, add unique event IDs |
| **SETUP-3** | AWS costs might exceed budget | Use t3.micro for staging, monitor with budget alerts |
| **PAY-2** | HD wallet private key management | Use AWS KMS, never log keys, audit access |

---

## 📋 Daily Standup Format

**What did you do yesterday?**
- Completed: [Ticket ID] - [Brief description]

**What will you do today?**
- Working on: [Ticket ID] - [Brief description]

**Any blockers?**
- Blocker: [Description] - Need: [What's needed to unblock]

**Sprint Progress**:
- Completed: X / Y story points
- On track / At risk / Behind

---

## 🎉 Definition of Done

A ticket is "Done" when:
- [ ] Code written and reviewed (PR approved)
- [ ] Tests written and passing
- [ ] Deployed to staging
- [ ] Manually tested on staging
- [ ] Documentation updated (if needed)
- [ ] No linter errors
- [ ] No console errors/warnings

---

## 🔄 Agile Ceremonies

### Sprint Planning (Monday, Week 1 & 3)
- Review backlog
- Estimate tickets (poker planning)
- Commit to sprint goal
- Assign tickets

### Daily Standup (Every day, 10am)
- 15 minutes max
- Update team on progress
- Raise blockers

### Sprint Review (Friday, Week 2 & 4)
- Demo completed features
- Get feedback
- Update roadmap

### Sprint Retrospective (Friday, Week 2 & 4)
- What went well?
- What could be improved?
- Action items for next sprint

---

## 📈 Tracking Progress

### Jira/Linear Board Setup

**Columns**:
1. **Backlog** - Not started
2. **To Do** - This sprint
3. **In Progress** - Actively working
4. **In Review** - PR submitted
5. **Testing** - On staging
6. **Done** - Shipped

**Swim Lanes**:
- Backend
- Frontend
- DevOps
- Compliance

### Burndown Chart
Track story points completed vs remaining each day.

---

## 🎯 Week-by-Week Goals

### Week 1 (Sprint 0)
**Goal**: Infrastructure ready
**Output**: Developers can commit code and see it deployed to staging

### Week 2 (Sprint 1 - Part 1)
**Goal**: Auth works
**Output**: Merchant can sign up, verify email, login

### Week 3 (Sprint 1 - Part 2)
**Goal**: API keys work
**Output**: Merchant can generate API key and make authenticated API call

### Week 4 (Sprint 2 - Part 1)
**Goal**: Checkout creation works
**Output**: API call creates checkout session with payment address

### Week 5 (Sprint 2 - Part 2)
**Goal**: Payment detection works
**Output**: System detects payment on testnet and updates status

### Week 6 (Sprint 3)
**Goal**: Webhooks and settlements
**Output**: Webhook delivered when payment confirmed, settlement can be requested

### Week 7 (Sprint 4 - Part 1)
**Goal**: Compliance checks
**Output**: Addresses screened, transactions logged

### Week 8 (Sprint 4 - Part 2)
**Goal**: Production ready
**Output**: Deployed to production, docs published, beta merchants invited

---

## 🚀 Post-MVP Backlog

Features to add **after** MVP launch:

### V1 Features (Month 3-4)
- [ ] Automated settlements
- [ ] NGN off-ramp (Yellow Card integration)
- [ ] Ethereum chain support
- [ ] USDT support
- [ ] Refunds
- [ ] Enhanced webhook retry (7-day schedule)
- [ ] 2FA
- [ ] Automated KYC (Smile Identity)
- [ ] Transaction exports (CSV)

### V2 Features (Month 5-7)
- [ ] Subscription billing
- [ ] Invoice generation
- [ ] Advanced analytics
- [ ] WooCommerce plugin
- [ ] Multi-signature custody (Fireblocks)
- [ ] Travel Rule automation
- [ ] White-label checkout

---

## 💡 Engineering Best Practices

### Code Reviews
- Every PR requires 1 approval
- Review within 4 hours
- Check: logic, tests, security, performance

### Testing Strategy
- Unit tests for business logic
- Integration tests for APIs
- E2E tests for critical paths
- Target: 70% code coverage

### Git Workflow
- Feature branches: `feature/PAY-1-checkout-api`
- Commit messages: `feat(checkout): implement session creation (PAY-1)`
- Squash merge to main
- Deploy main to staging automatically

### Security Checklist
- [ ] No secrets in code (use env vars)
- [ ] API keys hashed before storage
- [ ] Inputs validated
- [ ] SQL injection prevented (use ORM)
- [ ] Rate limiting enabled
- [ ] Error messages don't leak sensitive info

---

**Ready to build?** Import these tickets into Jira/Linear and start Sprint 0! 🚀

**Next**: [Legal & Compliance Partner Alignment](./LEGAL_COMPLIANCE_ALIGNMENT.md)

