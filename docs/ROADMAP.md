# MarblePay Development Roadmap

## Overview

This roadmap outlines the phased development of MarblePay from MVP to enterprise-grade platform.

**Total Timeline**: ~28 weeks (7 months)
**Methodology**: Agile/Scrum with 2-week sprints

---

## Phase 1: MVP (Weeks 1-8)

**Goal**: Prove core payment flow works with minimal features

### Sprint 1-2: Foundation (Weeks 1-4)
**Focus**: Project setup, architecture, basic infrastructure

#### Backend
- [ ] NestJS project setup with TypeScript
- [ ] PostgreSQL database schema design
- [ ] Redis integration (caching, queues)
- [ ] Authentication module (JWT, API keys)
- [ ] Basic merchant module (registration, profile)
- [ ] Environment configuration (dev, test, prod)

#### Frontend
- [ ] Next.js 14 project setup (App Router)
- [ ] Tailwind CSS + Shadcn UI components
- [ ] Authentication flow (login, register, 2FA)
- [ ] Merchant dashboard layout
- [ ] Basic navigation and routing

#### DevOps
- [ ] Docker setup (dev environment)
- [ ] GitHub Actions CI/CD pipeline
- [ ] Development database seeds
- [ ] Environment variables management

**Deliverables**:
- Running dev environment
- Merchant can register and login
- Basic dashboard shell

---

### Sprint 3-4: Core Payment Flow (Weeks 5-8)
**Focus**: Checkout sessions, blockchain integration, payments

#### Backend
- [ ] Wallet service (address generation, hot wallet)
- [ ] Infura/Alchemy integration (Ethereum, Base)
- [ ] Quote service (price fetching, gas estimation)
- [ ] Checkout session API
- [ ] Payment detection (blockchain watcher)
- [ ] Payment status tracking (pending → confirmed)
- [ ] Basic webhook system

#### Frontend
- [ ] Hosted checkout page (responsive design)
- [ ] Payment QR code display
- [ ] Real-time payment status updates (WebSocket)
- [ ] Payment details page
- [ ] Transaction history list

#### Blockchain
- [ ] Address pool management
- [ ] Transaction monitoring (eth_getLogs)
- [ ] Confirmation tracking
- [ ] USDC contract integration (Ethereum + Base)

**Deliverables**:
- **Working payment flow**:
  - Merchant creates session → Customer pays USDC → Payment confirmed
- Hosted checkout URL
- Basic webhook delivery

---

## Phase 2: V1 Production-Ready (Weeks 9-16)

**Goal**: Production-ready with compliance, fiat off-ramp, and merchant tools

### Sprint 5-6: Compliance & KYB (Weeks 9-12)
**Focus**: Merchant verification, AML screening, Travel Rule

#### Backend
- [ ] KYB service (document upload, verification workflow)
- [ ] Smile Identity integration (liveness, ID verification)
- [ ] Chainalysis/TRM integration (address screening)
- [ ] Compliance case management
- [ ] Travel Rule data collection
- [ ] Risk scoring engine
- [ ] Sanctions list screening (OFAC, UN, EU)

#### Frontend
- [ ] KYB onboarding flow (multi-step form)
- [ ] Document upload (drag-drop, preview)
- [ ] Liveness check (webcam integration)
- [ ] Verification status page
- [ ] Compliance dashboard (risk alerts)

#### Database
- [ ] KYB schema (merchants, beneficial_owners, documents)
- [ ] Screening results storage
- [ ] Audit log tables

**Deliverables**:
- Complete KYB flow
- Merchant can go from registration → verified
- Addresses screened before payment processing
- Travel Rule data collected for $1K+ transactions

---

### Sprint 7-8: Settlements & Fiat Off-Ramp (Weeks 13-16)
**Focus**: Payouts, NGN settlements, treasury management

#### Backend
- [ ] Settlement service (crypto payouts)
- [ ] Yellow Card API integration (NGN off-ramp)
- [ ] Payout queue and batch processing
- [ ] Ledger service (double-entry accounting)
- [ ] Balance tracking (available, pending, reserved)
- [ ] Multi-sig wallet support (optional)
- [ ] Refund processing

#### Frontend
- [ ] Balance overview page
- [ ] Payout request flow
- [ ] Settlement history
- [ ] Refund management
- [ ] Transaction receipts (PDF export)

#### Treasury
- [ ] Hot wallet funding automation
- [ ] Cold storage transfer logic
- [ ] Gas fee management
- [ ] FX rate tracking and spread calculation

**Deliverables**:
- Merchants can withdraw to crypto wallet
- Merchants can settle to NGN bank account
- Automated settlements (daily/weekly schedules)
- Refunds working end-to-end

---

## Phase 3: V1.5 Developer Experience (Weeks 17-20)

**Goal**: Excellent DX with plugins, SDKs, and documentation

### Sprint 9-10: Plugins & SDKs (Weeks 17-20)
**Focus**: WooCommerce, Shopify, SDKs

#### Plugins
- [ ] **WooCommerce Plugin**
  - Checkout integration
  - Order status syncing
  - Refund support
  - Settings page
  - WordPress.org submission
  
- [ ] **JavaScript SDK** (`@marblepay/js`)
  - Checkout session creation
  - Drop-in widget
  - Webhook signature verification
  - TypeScript types
  - NPM publication

- [ ] **Node.js SDK** (`@marblepay/node`)
  - Full API coverage
  - Idempotency handling
  - Retry logic
  - TypeScript support
  - NPM publication

- [ ] **Python SDK** (`marblepay`)
  - Full API coverage
  - Async support
  - Type hints
  - PyPI publication

#### Documentation
- [ ] Interactive API docs (Swagger/Redoc)
- [ ] Quickstart guides (5-minute integration)
- [ ] Code examples repository
- [ ] Postman collection
- [ ] Video tutorials
- [ ] Migration guides (from Paystack/Stripe)

**Deliverables**:
- WooCommerce plugin live on WordPress.org
- 3 SDKs published (JS, Node, Python)
- Comprehensive docs site
- Demo apps (Next.js, Express, Django)

---

## Phase 4: V2 Enterprise & Scale (Weeks 21-28)

**Goal**: Enterprise features, marketplace support, automation

### Sprint 11-12: Marketplace & Sub-Merchants (Weeks 21-24)
**Focus**: Multi-tenant accounts, revenue sharing

#### Backend
- [ ] Sub-merchant accounts
- [ ] Revenue share calculations
- [ ] Split payments (platform fee + merchant payout)
- [ ] Master merchant dashboard
- [ ] Sub-merchant onboarding API
- [ ] Aggregated reporting

#### Frontend
- [ ] Platform admin panel
- [ ] Sub-merchant management
- [ ] Revenue share configurator
- [ ] Aggregated analytics
- [ ] White-label checkout (custom branding)

**Deliverables**:
- Marketplace can onboard merchants via API
- Split payments working (80% merchant, 20% platform)
- Platform dashboard with analytics

---

### Sprint 13-14: Advanced Features (Weeks 25-28)
**Focus**: Subscriptions, invoices, advanced compliance

#### Backend
- [ ] **Subscriptions**
  - Recurring billing
  - Pre-funded vaults
  - Auto-charge logic
  - Grace periods and retries
  - Cancellation flow
  
- [ ] **Invoices**
  - Invoice generation (PDF)
  - Email delivery
  - Payment links
  - Partial payments
  - Reminders

- [ ] **Advanced Compliance**
  - ML-based risk scoring
  - Behavioral analysis
  - Velocity rules engine
  - Automated SAR filing
  - Case workflow automation

- [ ] **Additional Chains**
  - Solana integration
  - Polygon support
  - Optimism support

#### Frontend
- [ ] Subscription management UI
- [ ] Invoice builder
- [ ] Advanced analytics (cohort, retention)
- [ ] Custom reports builder
- [ ] Mobile app (React Native) - Phase 1

**Deliverables**:
- Subscription billing live
- Invoice API working
- Solana payments supported
- ML risk model deployed
- Mobile app beta (iOS + Android)

---

## Post-V2: Future Roadmap (Months 8-12)

### Q1 2026 Features
- [ ] **Multi-currency support**
  - Accept BTC, ETH, SOL
  - Auto-conversion to USDC
  - Multi-asset balances

- [ ] **International expansion**
  - Ghana support (SEC + BoG)
  - Kenya support (CMA)
  - South Africa (FSCA)

- [ ] **Enhanced custody**
  - Full cold storage automation
  - Insurance coverage (Lloyd's)
  - Hardware wallet support

### Q2 2026 Features
- [ ] **DeFi integrations**
  - Yield generation on idle USDC
  - Liquidity provision (Uniswap)
  - Automated treasury management

- [ ] **Bank-level features**
  - Virtual cards (crypto-backed)
  - IBAN accounts
  - SWIFT/SEPA transfers

- [ ] **Open banking**
  - Direct bank account debits (NGN)
  - Instant bank verification

---

## Team Growth Plan

### MVP (Weeks 1-8)
- 1x Backend Engineer (Fullstack)
- 1x Frontend Engineer
- 1x Blockchain Engineer (part-time)
- 1x Designer (contract)
- 1x Compliance Advisor (part-time)

### V1 (Weeks 9-16)
- 2x Backend Engineers
- 1x Frontend Engineer
- 1x Blockchain Engineer (full-time)
- 1x DevOps Engineer
- 1x Compliance Officer (full-time)
- 1x QA Engineer

### V2 (Weeks 17-28)
- 3x Backend Engineers
- 2x Frontend Engineers
- 1x Blockchain Engineer
- 1x DevOps Engineer
- 1x Compliance Officer
- 1x QA Engineer
- 1x Technical Writer
- 1x Support Engineer
- 1x Product Manager

### Post-V2 (Months 8-12)
- Head of Engineering
- 5x Backend Engineers
- 3x Frontend Engineers
- 2x Mobile Engineers
- 2x Blockchain Engineers
- 2x DevOps Engineers
- 2x Compliance Officers
- 2x QA Engineers
- 1x Security Engineer
- 2x Support Engineers
- 1x Technical Writer
- 1x Product Manager
- 1x Head of Compliance

---

## Budget Estimates

### MVP (Weeks 1-8)
- **Team**: $30,000 - $50,000
- **Infrastructure**: $500 - $1,000
- **Tools & Services**: $2,000 - $5,000
  - Infura/Alchemy: $500
  - Smile Identity: $1,000
  - Chainalysis: $2,000
- **Legal & Compliance**: $5,000 - $10,000
- **Total**: ~$40,000 - $70,000

### V1 (Weeks 9-16)
- **Team**: $60,000 - $100,000
- **Infrastructure**: $2,000 - $4,000
- **Tools & Services**: $5,000 - $10,000
- **Legal & Compliance**: $10,000 - $20,000
- **Total**: ~$80,000 - $135,000

### V2 (Weeks 17-28)
- **Team**: $120,000 - $200,000
- **Infrastructure**: $5,000 - $10,000
- **Tools & Services**: $10,000 - $20,000
- **Legal & Compliance**: $20,000 - $40,000
- **Marketing**: $20,000 - $50,000
- **Total**: ~$175,000 - $320,000

**Grand Total (7 months)**: $295,000 - $525,000

---

## Success Metrics

### MVP (Week 8)
- ✅ 5 test merchants onboarded
- ✅ 50+ test transactions processed
- ✅ 99% uptime
- ✅ < 30s checkout completion time
- ✅ 100% webhook delivery rate

### V1 (Week 16)
- ✅ 50 live merchants
- ✅ $100K+ transaction volume
- ✅ 99.9% uptime
- ✅ < 5min NGN settlement time
- ✅ 0 compliance violations

### V2 (Week 28)
- ✅ 500+ merchants
- ✅ $1M+ monthly volume
- ✅ 99.95% uptime
- ✅ 3 plugins live
- ✅ SOC 2 Type 1 certification

---

## Risk Mitigation

### Technical Risks
- **Blockchain downtime**: Multi-provider fallback (Infura + Alchemy)
- **Gas price spikes**: Dynamic fee adjustment + user warnings
- **Smart contract bugs**: Audits + insurance coverage
- **Database failure**: Automated backups + read replicas

### Regulatory Risks
- **SEC delays**: Start with CBN-only compliance, add SEC in parallel
- **Bank de-risking**: Maintain 2+ bank relationships
- **Travel Rule changes**: Modular architecture for easy updates

### Business Risks
- **Low merchant adoption**: Aggressive marketing + referral program
- **Competition**: Focus on Nigeria-first, superior DX
- **Market downturn**: Stablecoin-first strategy (less crypto volatility)

---

## Next Steps

### Week 1 Actions
1. [ ] Finalize team hiring (engineers, designer)
2. [ ] Set up project infrastructure (GitHub, CI/CD, staging)
3. [ ] Design database schema (ERD)
4. [ ] Create wireframes (checkout, dashboard)
5. [ ] Register domain and set up DNS
6. [ ] Open business bank accounts
7. [ ] Begin SEC Nigeria application

### Week 2 Actions
1. [ ] Sprint 1 kickoff (planning meeting)
2. [ ] Backend: Auth + Merchant modules
3. [ ] Frontend: Dashboard layout
4. [ ] DevOps: Docker + CI/CD
5. [ ] Daily standups at 10am WAT
6. [ ] Sprint review Friday week 2

---

**Let's build something amazing!** 🚀

