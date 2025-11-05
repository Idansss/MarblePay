# MarblePay MVP Prioritization

## Executive Summary

This document translates our comprehensive blueprint into an **executable MVP** that can launch in **6-8 weeks** with a small team. We've ruthlessly prioritized to include only what's **absolutely necessary** to process the first real payment.

---

## 🎯 MVP Success Criteria

**Goal**: Process first live USDC payment on Base with full compliance

**Definition of Done**:
- ✅ Merchant can sign up and complete KYB
- ✅ Merchant can create checkout session via API
- ✅ Customer can pay with USDC on Base
- ✅ Payment is detected and confirmed
- ✅ Webhook is delivered to merchant
- ✅ Merchant can withdraw USDC to their wallet
- ✅ All transactions screened for sanctions
- ✅ System logs everything for compliance

**Not in MVP** (defer to V1):
- ❌ NGN settlements (use crypto-only first)
- ❌ Multiple chains (Base only)
- ❌ Multiple assets (USDC only)
- ❌ Refunds (handle manually if needed)
- ❌ Subscriptions
- ❌ Advanced analytics
- ❌ White-label checkout

---

## 📊 MVP Feature Matrix

### Priority Levels
- **P0** - Must Have (MVP cannot launch without this)
- **P1** - Should Have (launch with limited functionality, add quickly after)
- **P2** - Nice to Have (V1 feature)
- **P3** - Future (V2+)

---

## 🔥 P0 Features (MVP Must-Haves)

### 1. **Authentication & Merchant Management**

#### Core Requirements
- [x] Email/password signup
- [x] Email verification
- [x] Login with JWT
- [x] API key generation (test + live modes)
- [x] Basic merchant profile

#### Out of Scope (MVP)
- [ ] 2FA (add in V1)
- [ ] OAuth providers (Google, etc.)
- [ ] Team member management
- [ ] Role-based access control

**Rationale**: Single merchant can test with email/password + API key. Security can be enhanced post-MVP.

---

### 2. **KYB/KYC (Simplified)**

#### Core Requirements
- [x] Basic business info form (name, email, country)
- [x] Manual document upload (CAC, ID)
- [x] **Manual review** by internal team
- [x] Simple approval/rejection workflow
- [x] Email notifications (approved/rejected)

#### Out of Scope (MVP)
- [ ] Automated KYC via Smile Identity (add V1)
- [ ] Liveness check
- [ ] Beneficial owner tracking
- [ ] Automated sanctions screening
- [ ] BVN verification

**Rationale**: For MVP, manually review 5-10 beta merchants. Automate when you have 50+ signups/week.

**Manual Process**:
1. Merchant uploads docs to dashboard
2. Admin receives email notification
3. Admin reviews docs in internal panel
4. Admin clicks "Approve" or "Reject" with reason
5. Merchant receives email notification

---

### 3. **Checkout & Payment Processing**

#### Core Requirements
- [x] **API: Create checkout session**
  - Accept: amount, currency (NGN/USD), chain (base only), description
  - Return: session ID, payment address, amount in USDC, QR code, expiry
- [x] **Hosted checkout page**
  - Display: payment amount, QR code, wallet address (copy button)
  - Show: countdown timer (15 min expiry)
  - Display: payment instructions
  - Real-time status updates (WebSocket)
- [x] **Payment detection**
  - Monitor address for incoming USDC on Base
  - Detect payment within 30 seconds
  - Wait for 2 confirmations (~10 seconds on Base)
  - Update status: pending → confirmed
- [x] **Quote engine (simplified)**
  - Fetch USDC price from CoinGecko
  - Calculate amount: `amountUSD / usdcPrice`
  - Add network fee estimate (fixed $0.05 for Base)
  - Lock quote for 15 minutes (cache in Redis)

#### Out of Scope (MVP)
- [ ] Multiple chains (Ethereum, Solana)
- [ ] Multiple assets (USDT, ETH, BTC)
- [ ] Dynamic gas estimation (use fixed fee)
- [ ] Underpay/overpay handling (reject if not exact)
- [ ] Partial payments
- [ ] Payment links (API only for MVP)

**Rationale**: Base + USDC = fast, cheap, reliable. Add complexity after validation.

**Simplified Flow**:
```
1. Merchant calls API: POST /checkout/sessions
2. System generates address from pool
3. System calculates USDC amount + locks quote
4. System returns session with payment details
5. Customer sends USDC to address
6. Watcher detects transaction (polls every 5s)
7. Wait for 2 confirmations
8. Update session status to "confirmed"
9. Trigger webhook
```

---

### 4. **Blockchain Integration (Minimal)**

#### Core Requirements
- [x] **RPC Provider**: Infura or Alchemy (Base Mainnet)
- [x] **Address Pool**:
  - Pre-generate 1,000 addresses
  - Store in database with "used" flag
  - Assign one per checkout session
  - Mark as "used" after assignment
- [x] **Transaction Monitoring**:
  - Poll RPC every 5 seconds for new blocks
  - Check assigned addresses for incoming transactions
  - Parse Transfer events from USDC contract
  - Verify amount matches expected
  - Count confirmations
- [x] **Hot Wallet (simplified)**:
  - Single Ethereum wallet (private key in AWS KMS)
  - Used for settlements only
  - Manual top-up of gas (ETH)

#### Out of Scope (MVP)
- [ ] MPC custody (Fireblocks)
- [ ] Cold storage
- [ ] Multi-sig
- [ ] Gas price optimization
- [ ] Mempool monitoring
- [ ] MEV protection

**Rationale**: Single hot wallet is fine for MVP with <$100K TVL. Upgrade custody as volume grows.

**Security for MVP**:
- Private key in AWS KMS (never in code/env vars)
- Spending limits enforced in code
- Alert if balance drops <$1K USD worth
- Manual review for settlements >$5K

---

### 5. **Webhooks (Basic)**

#### Core Requirements
- [x] **Events**:
  - `payment.pending` - Payment detected, awaiting confirmations
  - `payment.confirmed` - Payment confirmed
  - `payment.expired` - Session expired without payment
- [x] **Delivery**:
  - HMAC-SHA256 signature in header
  - POST to merchant's webhook URL
  - Basic retry: 3 attempts (1min, 5min, 15min)
  - Store delivery status in database
- [x] **Merchant Configuration**:
  - Set webhook URL in dashboard
  - View recent webhook deliveries
  - Manually retry failed webhooks

#### Out of Scope (MVP)
- [ ] Exponential backoff (7-day retry schedule)
- [ ] Webhook endpoint verification
- [ ] Event filtering (send all events for MVP)
- [ ] Batch webhook delivery

**Rationale**: Simple webhooks work for 95% of use cases. Enhance reliability post-MVP.

---

### 6. **Settlements (Manual for MVP)**

#### Core Requirements
- [x] **Settlement Request**:
  - Merchant clicks "Request Payout" in dashboard
  - Enter destination address
  - Show available balance
  - **Admin manually approves** (for MVP)
- [x] **Manual Settlement Process**:
  - Admin receives email notification
  - Admin reviews in admin panel
  - Admin sends USDC from hot wallet (via MetaMask)
  - Admin marks settlement as "completed" in system
  - Merchant receives email notification

#### Out of Scope (MVP)
- [ ] Automated settlements
- [ ] Scheduled settlements (daily, weekly)
- [ ] Batch settlements
- [ ] NGN off-ramp (crypto-only)

**Rationale**: For 5-10 beta merchants, manual settlements are fine. Automate at 50+ merchants.

**Why Manual?**:
- Reduces smart contract risk
- Allows manual review of each settlement
- Simpler MVP scope
- Still meets merchant needs (1-2 business days)

---

### 7. **Compliance (Minimal but Essential)**

#### Core Requirements
- [x] **Sanctions Screening**:
  - Check wallet address on payment initiation
  - Use Chainalysis API (or TRM Labs)
  - If hit: reject payment immediately
  - Log all checks for audit
- [x] **Transaction Monitoring**:
  - Log all transactions to database
  - Flag high-value (>$50K)
  - Flag velocity (>10 tx/hour per merchant)
  - **Manual review** of flagged transactions
- [x] **Audit Logging**:
  - Log all API requests
  - Log all admin actions
  - Log all payment events
  - Store for 90 days minimum (7 years for production)

#### Out of Scope (MVP)
- [ ] Automated SAR filing
- [ ] Travel Rule (handle manually if needed)
- [ ] Advanced AML rules engine
- [ ] Automated sanctions re-checks

**Rationale**: For MVP with <$1M volume, manual compliance review is acceptable. Automate as you scale.

**Manual Compliance Process**:
1. System flags suspicious transaction
2. Compliance officer receives email alert
3. Review transaction details in admin panel
4. Approve or reject with notes
5. If rejected, freeze merchant account pending investigation

---

### 8. **Admin Dashboard (Internal)**

#### Core Requirements
- [x] **Merchant Management**:
  - List all merchants
  - View merchant details
  - Approve/reject KYB applications
  - Suspend/unsuspend merchants
- [x] **Transaction Monitoring**:
  - List all transactions
  - Filter by status, merchant, date range
  - View transaction details
  - Flag/unflag transactions
- [x] **Settlement Management**:
  - List pending settlement requests
  - Approve settlements
  - Mark settlements as completed
  - View settlement history
- [x] **Compliance Dashboard**:
  - View flagged transactions
  - Review sanctions hits
  - View audit logs

#### Out of Scope (MVP)
- [ ] Advanced analytics
- [ ] Reporting dashboard
- [ ] Automated actions
- [ ] Multi-user admin access

**Rationale**: Single admin (founder) can manage MVP. Build team features later.

---

### 9. **Merchant Dashboard**

#### Core Requirements
- [x] **Overview Page**:
  - Total volume (24h, 7d, 30d)
  - Total transactions
  - Available balance (USDC)
  - Recent transactions (last 10)
- [x] **Transactions Page**:
  - List all transactions
  - Filter by status, date range
  - Search by transaction ID
  - View transaction details
- [x] **API Keys Page**:
  - Generate test keys
  - Generate live keys
  - Revoke keys
  - View key usage
- [x] **Settings Page**:
  - Update profile
  - Set webhook URL
  - Request payout
  - Contact support

#### Out of Scope (MVP)
- [ ] Advanced analytics
- [ ] Custom reports
- [ ] Team management
- [ ] Bulk exports

**Rationale**: Simple dashboard for core workflows. Enhance based on user feedback.

---

### 10. **Developer Documentation**

#### Core Requirements
- [x] **Getting Started Guide**:
  - Sign up flow
  - Get test API key
  - Make first API call
  - Test payment flow
  - Set up webhooks
- [x] **API Reference**:
  - Authentication
  - Create checkout session
  - Retrieve checkout session
  - List transactions
  - Webhook events
- [x] **Code Examples**:
  - cURL
  - Node.js
  - Python
  - PHP

#### Out of Scope (MVP)
- [ ] SDKs (hand-write examples for MVP)
- [ ] Interactive API explorer
- [ ] Video tutorials
- [ ] Use case guides

**Rationale**: Clear docs with copy-paste examples = good enough for MVP. Invest in SDKs post-launch.

---

## ⚠️ What We're NOT Building in MVP

### Features Explicitly Deferred

| Feature | Defer To | Rationale |
|---------|----------|-----------|
| NGN Settlements | V1 (Month 3) | Requires Yellow Card integration, adds complexity |
| Multiple Chains | V1 (Month 3) | Base is fast + cheap, prove model first |
| USDT Support | V1 (Month 3) | USDC sufficient for MVP, USDT adds screening burden |
| Refunds | V1 (Month 4) | Handle manually for MVP (<10 cases expected) |
| Subscriptions | V2 (Month 6) | Complex feature, not needed to validate core value prop |
| Advanced Analytics | V2 (Month 6) | Basic dashboard metrics sufficient for MVP |
| White-Label Checkout | V2 (Month 7) | Enterprise feature, not needed for beta merchants |
| 2FA | V1 (Month 3) | Email verification + API keys = sufficient for MVP |
| Automated KYC | V1 (Month 3) | Manual review faster to build, fine for <50 merchants |
| MPC Custody | V1 (Month 4) | Hot wallet acceptable for <$100K TVL |
| Travel Rule | V1 (Month 4) | No $1K+ payments expected in MVP |
| SAR Automation | V2 (Month 6) | Manual compliance review for MVP |

---

## 🎯 MVP Scope Summary

### What Customers Can Do
1. ✅ Sign up as merchant (email verification)
2. ✅ Submit KYB docs (manually reviewed)
3. ✅ Get test API key
4. ✅ Create checkout session via API
5. ✅ Share hosted checkout URL with customer
6. ✅ Customer pays with USDC on Base
7. ✅ Receive webhook when payment confirmed
8. ✅ View transaction in dashboard
9. ✅ Request payout to their wallet (manually processed)
10. ✅ Receive USDC within 24-48 hours

### What We Can Do
1. ✅ Manually review KYB applications
2. ✅ Monitor all transactions
3. ✅ Screen addresses for sanctions
4. ✅ Flag suspicious activity
5. ✅ Manually approve settlements
6. ✅ View audit logs
7. ✅ Suspend merchants if needed

### What We Can't Do (Yet)
- ❌ Settle to NGN bank accounts
- ❌ Accept payments on Ethereum or Solana
- ❌ Process refunds automatically
- ❌ Generate advanced reports
- ❌ Customize checkout appearance
- ❌ Offer subscription billing

---

## 📅 MVP Timeline (6-8 Weeks)

### Week 1-2: Foundation
- **Backend**: Auth, merchant model, database schema
- **Frontend**: Login/signup, dashboard shell
- **DevOps**: AWS setup, CI/CD, staging environment
- **Deliverable**: Merchant can sign up and login

### Week 3-4: Core Payment Flow
- **Backend**: Checkout API, quote engine, address pool
- **Frontend**: Hosted checkout page, QR code
- **Blockchain**: RPC setup, transaction monitoring
- **Deliverable**: End-to-end payment works on testnet

### Week 5-6: Webhooks & Settlements
- **Backend**: Webhook delivery, settlement API
- **Frontend**: Transaction list, payout request
- **Admin**: Settlement approval panel
- **Deliverable**: Full flow works with manual settlement

### Week 7-8: Compliance & Polish
- **Backend**: Sanctions screening, audit logging
- **Frontend**: Dashboard polish, error handling
- **Admin**: Compliance dashboard, KYB review
- **Docs**: API reference, getting started guide
- **Deliverable**: Production-ready MVP

---

## 💰 MVP Budget

### Team (6-8 weeks)
- 1x Fullstack Engineer (Backend + Frontend) - $12K-16K
- 1x Blockchain Engineer (part-time) - $6K-8K
- 1x Designer (contract) - $2K-3K
- 1x Founder (free, full-time)

**Total**: $20K-27K

### Infrastructure (Monthly)
- AWS (RDS, ECS, S3) - $300
- Infura/Alchemy - $200
- Chainalysis API - $500 (starter tier)
- SendGrid - $20
- Misc - $100

**Total**: ~$1,200/month

### One-Time Costs
- Domain + SSL - $50
- Legal review (ToS, Privacy Policy) - $2K-5K
- Compliance consultation - $2K-3K

**Total**: ~$4K-8K

**Grand Total MVP**: $25K-36K

---

## 🎓 Launch Checklist

### Week 8: Pre-Launch

#### Technical
- [ ] All core features tested on mainnet
- [ ] Error handling for common cases
- [ ] Rate limiting configured
- [ ] Monitoring & alerts set up
- [ ] Database backups automated
- [ ] Hot wallet funded with gas

#### Compliance
- [ ] Sanctions screening tested
- [ ] Audit logging verified
- [ ] Compliance officer trained
- [ ] Manual review process documented
- [ ] Incident response plan ready

#### Legal
- [ ] Terms of Service published
- [ ] Privacy Policy published
- [ ] Cookie policy (if needed)
- [ ] Merchant agreement template ready

#### Documentation
- [ ] Getting Started guide published
- [ ] API reference complete
- [ ] Code examples tested
- [ ] Webhook documentation clear
- [ ] FAQ page created

#### Business
- [ ] 5-10 beta merchants recruited
- [ ] Support email set up (support@marblepay.io)
- [ ] Status page live (status.marblepay.io)
- [ ] Pricing page published
- [ ] Demo video recorded

---

## 🚀 Launch Strategy

### Beta Program (Week 9-12)

**Target**: 5-10 friendly merchants

**Ideal Beta Merchants**:
- Tech-savvy (can integrate API)
- Low volume (<$10K/month expected)
- Patient with bugs
- Willing to give feedback
- Based in Lagos/Abuja (easy to meet)

**Recruitment**:
- Personal network
- Twitter DMs to crypto merchants
- Lagos tech community Slack channels
- Offer: Free fees for first 3 months

**Success Criteria**:
- 5+ merchants onboarded
- 50+ real transactions processed
- Average checkout completion time <2 minutes
- 0 critical bugs
- Positive feedback (NPS >8)

### Public Launch (Week 13+)

**Only after**:
- Beta program successful
- All critical bugs fixed
- SEC Nigeria application submitted
- Bank account opened for settlements
- 2+ case studies from beta merchants

---

## 📊 MVP vs V1 vs V2 Comparison

| Feature | MVP | V1 | V2 |
|---------|-----|----|----|
| **Timeline** | Week 8 | Month 4 | Month 7 |
| **Chains** | Base | + Ethereum, Solana | + Polygon, Arbitrum |
| **Assets** | USDC | + USDT | + ETH, BTC |
| **Settlement** | USDC (manual) | USDC (auto) + NGN | + EUR, GBP |
| **KYB** | Manual review | Automated (Smile ID) | Enhanced DD |
| **Compliance** | Manual screening | Rules engine | SAR automation |
| **Refunds** | Manual | Automated | + Partial |
| **Webhooks** | Basic | Enhanced retry | + Filters |
| **Analytics** | Basic metrics | Conversion funnel | ML forecasting |
| **Plugins** | None | WooCommerce | + Shopify |
| **Custody** | Hot wallet | MPC (Fireblocks) | + Multi-sig cold |
| **Team** | 2-3 people | 6-8 people | 10-15 people |

---

## 🎯 Success Metrics

### MVP Goals (Week 8)
- ✅ **5 merchants** onboarded and verified
- ✅ **50 transactions** processed successfully
- ✅ **$5K+ volume** processed
- ✅ **99% uptime** (excluding planned maintenance)
- ✅ **<30s payment detection** average
- ✅ **100% webhook delivery** (with retries)
- ✅ **0 security incidents**
- ✅ **0 compliance violations**

### V1 Goals (Month 4)
- ✅ **50 merchants** active
- ✅ **$100K+ monthly volume**
- ✅ **1K+ transactions/month**
- ✅ **<5min average settlement** time
- ✅ **Positive unit economics** (revenue > costs)

### V2 Goals (Month 7)
- ✅ **200+ merchants**
- ✅ **$500K+ monthly volume**
- ✅ **10K+ transactions/month**
- ✅ **SEC license** approved (or in progress)
- ✅ **SOC 2 Type I** audit passed

---

## ⚡ Quick Decision Framework

**When deciding on a feature for MVP, ask**:

1. **Can we launch without it?** If yes → defer
2. **Can we do it manually?** If yes → defer automation
3. **Will <10 merchants need it?** If no → defer
4. **Does it block the core flow?** If no → defer
5. **Is it required by law?** If no → simplify

**Examples**:
- ❓ "Should we build refunds?" → No, handle manually for MVP
- ❓ "Should we support Ethereum?" → No, Base is sufficient
- ❓ "Should we automate KYB?" → No, manual review for <50 merchants
- ❓ "Should we build 2FA?" → No, email verification is sufficient
- ❓ "Should we screen for sanctions?" → **YES**, required by law

---

## 🎉 You're Ready When...

✅ You've identified your first 5 beta merchants
✅ You have $30K-40K budget for MVP
✅ You can dedicate 6-8 weeks full-time
✅ You have 1-2 engineers committed
✅ You've accepted you'll do things manually at first
✅ You're ready to iterate based on feedback

---

**Next Step**: [Engineering Tickets & Milestones](./ENGINEERING_TICKETS.md)

**Reminder**: The perfect MVP doesn't exist. Ship fast, learn fast, iterate fast. 🚀

