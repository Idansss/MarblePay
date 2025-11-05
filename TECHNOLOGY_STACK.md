# MarblePay Technology Stack

## Overview

MarblePay uses a modern, scalable technology stack optimized for crypto payment processing, compliance, and developer experience.

---

## Frontend

### Core Framework
**Next.js 14+** (App Router)
- **Why**: Best-in-class React framework with SSR, SSG, and API routes
- **Features**: Server components, streaming, built-in optimization
- **Deployment**: Vercel (easy scaling, edge functions)

### Language
**TypeScript 5+**
- Strict type safety
- Better IDE support
- Fewer runtime errors

### UI Framework
**React 18+**
- Industry standard
- Huge ecosystem
- Concurrent rendering

### Styling
**Tailwind CSS 3+**
- Utility-first CSS
- Fast development
- Small bundle size
- JIT compilation

### Component Library
**Shadcn UI**
- Accessible components (ARIA)
- Customizable with Tailwind
- Radix UI primitives
- No runtime overhead

### State Management
**React Query (TanStack Query)**
- Server state management
- Automatic caching
- Optimistic updates
- Background refetching

**Zustand** (for client state)
- Lightweight (1KB)
- Simple API
- No boilerplate

### Forms
**React Hook Form**
- Performant (uncontrolled)
- Easy validation
- TypeScript support

**Zod** (schema validation)
- Type inference
- Runtime validation
- Composable schemas

### Data Fetching
**Axios**
- Interceptors for auth
- Request/response transformation
- Automatic retries

### Real-time
**Socket.io Client**
- WebSocket for payment status
- Automatic reconnection
- Room-based broadcasting

### Charts & Analytics
**Recharts**
- Responsive charts
- Composable components
- D3-based

### Date Handling
**date-fns**
- Lightweight (vs Moment)
- Tree-shakeable
- Immutable

### Icons
**Lucide React**
- 1000+ icons
- Tree-shakeable
- Consistent design

---

## Backend

### Core Framework
**NestJS**
- **Why**: Enterprise-grade Node.js framework with TypeScript
- **Features**: Modular architecture, dependency injection, decorators
- **Alternatives considered**: Express (too minimal), Fastify (less ecosystem)

### Language
**TypeScript 5+**
- Type safety across stack
- Better refactoring
- Interface with frontend types

### Runtime
**Node.js 20 LTS**
- Stable and secure
- Native ESM support
- Performance improvements

### API Architecture
**REST + GraphQL (future)**
- REST for public API (v1)
- GraphQL for internal admin (v2)

### Validation
**class-validator + class-transformer**
- Decorator-based validation
- Automatic transformation
- Integrates with NestJS

### Authentication
**Passport.js**
- Strategies: Local, JWT, API Key
- Extensible (OAuth in future)

**JWT (jsonwebtoken)**
- Stateless authentication
- Short-lived access tokens
- Refresh token rotation

**bcrypt**
- Password hashing
- Configurable rounds (12)

### Authorization
**CASL (Ability-based)**
- Fine-grained permissions
- Role-based access control (RBAC)
- Conditions and fields

---

## Database

### Primary Database
**PostgreSQL 15+**
- **Why**: ACID compliance, JSON support, reliability
- **Extensions**: 
  - `uuid-ossp` (UUID generation)
  - `pg_trgm` (fuzzy search)
  - `pg_stat_statements` (query performance)
  
### ORM
**TypeORM**
- TypeScript-first
- Migrations support
- Multiple DB support (future multi-tenancy)
- Active Record + Data Mapper patterns

**Alternative considered**: Prisma (less mature for complex queries)

### Migrations
**TypeORM CLI**
- Version-controlled schema
- Rollback support
- Seed data scripts

### Connection Pooling
**PgBouncer**
- Efficient connection reuse
- Transaction pooling
- Reduced overhead

---

## Caching & Queue

### Redis 7+
**Use Cases**:
1. **Caching**
   - Price quotes (10-30s TTL)
   - User sessions
   - Rate limiting counters
   - API response cache

2. **Queues** (Redis Streams)
   - Webhook delivery
   - Payment processing
   - Settlement batching
   - Email sending

3. **Pub/Sub**
   - Real-time payment updates
   - Notification broadcasting

**Why not Kafka for MVP?**: Redis Streams sufficient for <1M events/day

---

## Event Streaming (V2)

### Apache Kafka
**Use Cases**:
- High-volume transaction events
- Audit logs
- Real-time analytics
- Cross-service communication

**Deployment**: Confluent Cloud (managed)

---

## Blockchain Infrastructure

### RPC Providers
**Primary**: Infura
- Ethereum (Mainnet, Sepolia)
- Base (Mainnet, Testnet)
- Reliable uptime (99.9%)
- WebSocket support

**Backup**: Alchemy
- Failover provider
- Enhanced APIs (NFT, trace)
- Webhooks for address monitoring

**Alternative**: QuickNode (premium features)

### Web3 Libraries
**ethers.js v6**
- Ethereum interactions
- Contract ABI handling
- Transaction signing
- Event filtering

**@solana/web3.js** (for Solana)
- SPL token support
- Transaction construction
- RPC methods

### Smart Contracts
**Solidity 0.8+** (future: custom contracts)
- USDC: 0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48 (Ethereum)
- USDC: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 (Base)

**Interfaces**: ERC-20 standard

---

## Custody & Wallet Management

### MPC Wallet (V1)
**Fireblocks**
- Multi-party computation
- No single point of failure
- Policy engine (approval workflows)
- Insurance coverage

**Alternative**: BitGo

### HSM (Hardware Security Module) (V2)
**AWS CloudHSM**
- FIPS 140-2 Level 3 certified
- On-premises key storage
- Integration with KMS

### Key Management
**AWS KMS / GCP Secret Manager**
- Encrypted environment variables
- API keys, webhook secrets
- Database credentials
- Automatic rotation

---

## Compliance & Risk

### KYC/KYB
**Smile Identity** (Primary - Nigeria)
- ID document verification
- Liveness detection
- BVN validation
- Biometric matching

**Dojah** (Backup)
- KYC/KYB verification
- Address verification
- Phone verification

**VerifyMe** (Alternative)
- CAC (Corporate Affairs Commission) lookup
- BVN verification

### Blockchain Analytics
**Chainalysis**
- KYT (Know Your Transaction)
- Sanctions screening (OFAC, UN, EU)
- Typology detection (ransomware, darknet)
- Cluster analysis

**TRM Labs** (Alternative + Travel Rule)
- Travel Rule compliance
- Real-time screening
- Case management

### Sanctions Lists
- OFAC (US Treasury)
- UN Security Council
- EU Consolidated List
- UK HM Treasury

**Update frequency**: Daily (automated)

---

## Fiat On/Off-Ramp

### Yellow Card** (Primary - Nigeria)
- NGN deposits/withdrawals
- Bank transfer integration
- API-first
- Regulated VASP

### Transak (Backup)
- Global coverage (150+ countries)
- Multiple fiat currencies
- Compliance built-in

**Note**: MoonPay paused Nigeria (not using)

---

## Payment Processing

### Price Feeds
**CoinGecko API**
- Free tier: 50 calls/min
- Pro tier: 500 calls/min
- Historical data

**Alternative**: CoinMarketCap API

### Gas Estimation
**Infura Gas API**
- Real-time gas prices
- EIP-1559 support (base + priority fee)
- Network congestion data

**Etherscan Gas Tracker** (Backup)

---

## Email & Notifications

### Email
**SendGrid**
- Transactional emails
- Templates
- Analytics (open rate, click rate)
- DMARC/DKIM configured

**Alternative**: Postmark

### SMS
**Twilio**
- 2FA codes
- Transaction alerts
- Nigeria coverage

**Alternative**: Termii (Nigeria-focused)

### Push Notifications
**Firebase Cloud Messaging (FCM)**
- Mobile app notifications
- Web push (future)

---

## File Storage

### S3-Compatible Object Storage
**AWS S3**
- KYC documents
- Invoice PDFs
- Transaction receipts
- Encrypted at rest (AES-256)

**Backup**: Cloudflare R2 (zero egress fees)

---

## Monitoring & Observability

### Logging
**Winston** (application logs)
- Structured JSON logs
- Multiple transports (console, file, Elasticsearch)
- Log levels (error, warn, info, debug)

**Elasticsearch** (log storage)
- Full-text search
- Kibana dashboards
- Alerting

### Metrics
**Prometheus**
- Time-series metrics
- Pull-based model
- PromQL queries

**Grafana**
- Metric visualization
- Custom dashboards
- Alerting rules

### Tracing
**OpenTelemetry**
- Distributed tracing
- Span correlation
- Service map

**Jaeger** (trace storage)
- Trace visualization
- Performance bottlenecks

### Error Tracking
**Sentry**
- Real-time error reporting
- Source maps (frontend)
- Stack traces
- User context

### Uptime Monitoring
**UptimeRobot**
- API endpoint monitoring
- Website uptime
- SSL expiry checks
- Alerts (email, SMS, Slack)

### APM (Application Performance Monitoring)
**New Relic** (optional)
- Performance insights
- Transaction tracing
- Database query analysis

---

## Security

### Web Application Firewall (WAF)
**Cloudflare**
- DDoS protection
- Rate limiting
- Bot mitigation
- SSL/TLS termination

### Secrets Management
**AWS Secrets Manager**
- Automatic rotation
- Audit logs
- Fine-grained access control

**Alternative**: HashiCorp Vault

### Vulnerability Scanning
**Snyk**
- Dependency scanning
- Container scanning
- IaC scanning

**GitHub Dependabot**
- Automated dependency updates
- Security advisories

### Penetration Testing
**Annual audits** by certified firms
- OWASP Top 10 coverage
- API security testing
- Infrastructure review

---

## DevOps & Infrastructure

### Cloud Provider
**AWS** (Primary)
- ECS (Elastic Container Service) for services
- RDS (Relational Database Service) for PostgreSQL
- ElastiCache for Redis
- S3 for storage
- CloudFront for CDN
- Route 53 for DNS
- KMS for encryption

**Alternative**: GCP (multi-cloud future)

### Containerization
**Docker**
- Consistent environments
- Easy local development
- Production parity

**Docker Compose** (local dev)

### Orchestration
**AWS ECS** (MVP/V1)
- Managed container orchestration
- Auto-scaling
- Load balancing

**Kubernetes** (V2 - if scale demands)
- EKS (Elastic Kubernetes Service)
- Helm charts
- Istio service mesh (optional)

### CI/CD
**GitHub Actions**
- Automated testing
- Build Docker images
- Deploy to staging/production
- Security scanning

**Workflows**:
- `test.yml` - Run tests on PR
- `build.yml` - Build Docker images
- `deploy-staging.yml` - Deploy to staging
- `deploy-production.yml` - Deploy to production (manual approval)

### Infrastructure as Code (IaC)
**Terraform**
- AWS resource provisioning
- Version-controlled infrastructure
- State management (S3 backend)

**Alternative**: AWS CDK

### Configuration Management
**Ansible** (optional - for VM-based deployments)

---

## Testing

### Unit Testing
**Jest**
- Fast and reliable
- Snapshot testing
- Coverage reports
- Mocking

**Target**: 80% code coverage

### Integration Testing
**Supertest** (API testing)
- HTTP assertions
- Test NestJS endpoints

### E2E Testing
**Playwright**
- Cross-browser testing
- Auto-wait for elements
- Network interception

**Cypress** (alternative)

### Load Testing
**k6**
- Scriptable load tests
- Performance regression testing
- CI/CD integration

### Blockchain Testing
**Hardhat** (smart contract testing)
- Local blockchain
- Contract deployment
- Transaction simulation

**Tenderly** (transaction simulation)

---

## Documentation

### API Documentation
**Swagger/OpenAPI**
- Auto-generated from NestJS decorators
- Interactive testing (Swagger UI)
- Spec export (YAML/JSON)

### Developer Portal
**Docusaurus**
- MDX support
- Versioned docs
- Search (Algolia)
- Live code examples

### Diagrams
**Mermaid.js**
- Flowcharts
- Sequence diagrams
- ERD diagrams
- Markdown-based

---

## Development Tools

### Package Manager
**npm** (or **pnpm** for faster installs)

### Code Quality
**ESLint**
- Linting rules
- Auto-fix on save
- Airbnb style guide (customized)

**Prettier**
- Code formatting
- Consistent style

**Husky** (Git hooks)
- Pre-commit: lint + format
- Pre-push: run tests

**lint-staged**
- Only lint changed files

### Git Workflow
**GitHub**
- Monorepo or multi-repo (TBD)
- Protected main branch
- PR reviews required
- Conventional commits

### API Testing
**Postman / Insomnia**
- Collection of endpoints
- Environment variables
- Pre-request scripts

### Database Management
**DBeaver / pgAdmin**
- Query editor
- Schema visualization
- Data export

---

## Analytics & Business Intelligence

### Product Analytics
**Mixpanel**
- User behavior tracking
- Funnel analysis
- Cohort reports

**Alternative**: Amplitude

### Custom Analytics
**PostgreSQL + Metabase**
- Internal dashboards
- SQL-based reports
- Scheduled reports

---

## Customer Support

### Helpdesk
**Intercom**
- Live chat
- Help center
- Email support
- In-app messaging

**Alternative**: Zendesk

### Status Page
**Statuspage.io** (by Atlassian)
- Incident updates
- Maintenance windows
- Uptime history
- Email/SMS notifications

---

## Collaboration Tools

### Project Management
**Linear** (or **Jira**)
- Sprint planning
- Issue tracking
- Roadmap

### Communication
**Slack**
- Team communication
- Integrations (GitHub, Sentry, Uptime)
- Channels per service

### Documentation
**Notion** (internal docs)
- Company wiki
- Meeting notes
- Runbooks

### Design
**Figma**
- Wireframes
- UI mockups
- Design system
- Prototyping

---

## Compliance & Legal Tools

### Contract Management
**DocuSign**
- Merchant agreements
- E-signatures
- Audit trail

### Data Protection
**OneTrust** (optional - enterprise)
- NDPA compliance
- Cookie consent
- Data mapping

---

## Cost Optimization

### MVP (Monthly Costs)
- AWS: $300-500
- RPC Providers: $100-200
- Compliance APIs: $500-1000
- Monitoring: $100-200
- **Total**: ~$1,000-2,000/month

### V1 (Monthly Costs)
- AWS: $1,000-2,000
- RPC Providers: $300-500
- Compliance APIs: $1,500-3,000
- Monitoring: $300-500
- **Total**: ~$3,000-6,000/month

### Scaling (10K merchants)
- AWS: $10,000-20,000
- RPC Providers: $2,000-5,000
- Compliance APIs: $10,000-20,000
- Monitoring: $1,000-2,000
- **Total**: ~$23,000-47,000/month

---

## Technology Decisions: Why We Chose What We Chose

### PostgreSQL over MongoDB
- ✅ ACID compliance (critical for financial data)
- ✅ Strong consistency
- ✅ Complex queries (JOIN, aggregations)
- ✅ JSON support (best of both worlds)

### NestJS over Express
- ✅ Structure and modularity
- ✅ TypeScript-first
- ✅ Dependency injection
- ✅ Built-in validation, auth, websockets

### Redis Streams over Kafka (MVP)
- ✅ Simpler setup
- ✅ Lower cost
- ✅ Sufficient for <1M events/day
- 🔄 Migrate to Kafka when needed (V2)

### Fireblocks over Self-Custody
- ✅ Insurance coverage
- ✅ SOC 2 certified
- ✅ Policy engine
- ❌ Higher cost (worth it for security)

### Next.js over Vanilla React
- ✅ SEO (server-side rendering)
- ✅ File-based routing
- ✅ API routes (BFF pattern)
- ✅ Optimized by default

---

## Future Technology Considerations

### Potential Upgrades (V2+)
- **GraphQL**: For admin dashboard (complex queries)
- **gRPC**: For internal service communication (faster than REST)
- **Rust**: For high-performance services (e.g., blockchain watcher)
- **WebAssembly**: For client-side cryptography
- **Edge computing**: Cloudflare Workers for low-latency APIs

### Emerging Technologies to Watch
- **Account Abstraction (ERC-4337)**: Gasless transactions
- **Layer 2 Rollups**: zkSync, Arbitrum (lower fees)
- **CBDCs**: Central Bank Digital Currencies integration
- **ZK Proofs**: Privacy-preserving compliance

---

**Stack Version**: 1.0 (Updated: November 2025)

