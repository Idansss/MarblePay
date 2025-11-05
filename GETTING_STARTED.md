# Getting Started with MarblePay Development

This guide will help you set up your local development environment and start building MarblePay.

---

## Prerequisites

Before you begin, ensure you have the following installed:

### Required
- **Node.js 20 LTS** - [Download](https://nodejs.org/)
- **npm 10+** or **pnpm** - Comes with Node.js
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop)
- **Git** - [Download](https://git-scm.com/)
- **PostgreSQL 15+** - Or use Docker (recommended)
- **Redis 7+** - Or use Docker (recommended)

### Recommended
- **VS Code** - [Download](https://code.visualstudio.com/)
  - Extensions: ESLint, Prettier, TypeScript, Docker
- **Postman** or **Insomnia** - For API testing
- **MetaMask** - For blockchain testing
- **Testnet ETH/USDC** - From faucets

---

## Quick Start (5 Minutes)

### 1. Clone the Repository

```bash
# Clone the repo (once created)
git clone https://github.com/your-org/marblepay.git
cd marblepay
```

### 2. Install Dependencies

```bash
# Install all dependencies
npm install

# Or using pnpm (faster)
pnpm install
```

### 3. Set Up Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your values (see below)
```

### 4. Start Infrastructure (Docker)

```bash
# Start PostgreSQL + Redis
docker-compose up -d

# Check services are running
docker-compose ps
```

### 5. Run Database Migrations

```bash
# Create database schema
npm run migration:run

# Seed test data
npm run seed
```

### 6. Start Development Servers

```bash
# Terminal 1: Start backend API
npm run dev:api

# Terminal 2: Start frontend dashboard
npm run dev:web

# Terminal 3: Start blockchain watcher (optional)
npm run dev:watcher
```

### 7. Open in Browser

- **Dashboard**: http://localhost:3000
- **API**: http://localhost:4000
- **API Docs**: http://localhost:4000/docs

---

## Detailed Setup

### Step 1: Environment Variables

Create a `.env` file in the root directory:

```bash
# Database
DATABASE_URL=postgresql://marblepay:password@localhost:5432/marblepay_dev
DATABASE_SYNC=false # Set to true only in dev for auto-schema-sync

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=15m
REFRESH_TOKEN_EXPIRATION=7d

# API Keys
API_KEY_PREFIX=mp_test_
WEBHOOK_SECRET_PREFIX=whsec_

# Blockchain RPC
INFURA_API_KEY=your-infura-api-key
ALCHEMY_API_KEY=your-alchemy-api-key
ETHEREUM_NETWORK=sepolia # or mainnet
BASE_NETWORK=base-sepolia # or base

# Wallet (Hot Wallet - TEST ONLY)
HOT_WALLET_PRIVATE_KEY=your-test-wallet-private-key
HOT_WALLET_ADDRESS=0x...

# Compliance APIs (Test Mode)
SMILE_IDENTITY_API_KEY=test_key
SMILE_IDENTITY_PARTNER_ID=test_partner
CHAINALYSIS_API_KEY=test_key
TRM_API_KEY=test_key

# Email
SENDGRID_API_KEY=your-sendgrid-api-key
FROM_EMAIL=noreply@marblepay.io

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:4000

# Environment
NODE_ENV=development
LOG_LEVEL=debug
```

### Step 2: Get API Keys

#### Infura (Blockchain RPC)
1. Go to https://infura.io/
2. Sign up for free account
3. Create a new project
4. Copy API key to `.env`

#### Alchemy (Backup RPC)
1. Go to https://www.alchemy.com/
2. Sign up for free account
3. Create app (Ethereum Sepolia)
4. Copy API key to `.env`

#### Testnet Tokens
Get free test USDC from:
- **Ethereum Sepolia**: https://faucet.circle.com/
- **Base Sepolia**: https://faucet.quicknode.com/base/sepolia

### Step 3: Database Setup

#### Option A: Docker (Recommended)

```bash
# Start PostgreSQL container
docker-compose up -d postgres

# Verify it's running
docker-compose logs postgres
```

#### Option B: Local PostgreSQL

```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt-get install postgresql-15
sudo systemctl start postgresql

# Windows
# Download installer from postgresql.org
```

Create database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE marblepay_dev;
CREATE USER marblepay WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE marblepay_dev TO marblepay;
\q
```

### Step 4: Redis Setup

#### Option A: Docker (Recommended)

```bash
# Start Redis container
docker-compose up -d redis

# Verify it's running
docker exec -it marblepay-redis redis-cli ping
# Should return: PONG
```

#### Option B: Local Redis

```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# Windows
# Download from https://github.com/microsoftarchive/redis/releases
```

### Step 5: Run Migrations

```bash
# Generate migration (if schema changed)
npm run migration:generate -- -n CreateUsersTable

# Run all pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Step 6: Seed Test Data

```bash
# Seed database with test data
npm run seed

# This creates:
# - 1 admin user (admin@marblepay.io / password)
# - 3 test merchants
# - Sample transactions
# - Test API keys
```

### Step 7: Start Development

```bash
# Start all services with one command
npm run dev

# Or start individually:
npm run dev:api       # Backend (port 4000)
npm run dev:web       # Frontend (port 3000)
npm run dev:watcher   # Blockchain watcher
```

---

## Project Structure

```
marblepay/
├── packages/
│   ├── api/                 # Backend API (NestJS)
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── merchants/
│   │   │   │   ├── payments/
│   │   │   │   ├── wallet/
│   │   │   │   ├── quotes/
│   │   │   │   ├── settlements/
│   │   │   │   ├── webhooks/
│   │   │   │   ├── compliance/
│   │   │   │   └── ledger/
│   │   │   ├── common/      # Shared utilities
│   │   │   ├── config/      # Configuration
│   │   │   └── main.ts      # Entry point
│   │   └── test/            # Integration tests
│   │
│   ├── web/                 # Frontend Dashboard (Next.js)
│   │   ├── app/             # App Router
│   │   │   ├── (auth)/      # Auth pages
│   │   │   ├── (dashboard)/ # Dashboard pages
│   │   │   └── api/         # API routes
│   │   ├── components/      # React components
│   │   ├── lib/             # Utilities
│   │   └── styles/          # Global styles
│   │
│   ├── checkout/            # Hosted Checkout (Next.js)
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   │
│   ├── sdk-js/              # JavaScript SDK
│   ├── sdk-node/            # Node.js SDK
│   ├── sdk-python/          # Python SDK
│   │
│   └── shared/              # Shared types/utils
│       ├── types/           # TypeScript types
│       └── constants/       # Constants
│
├── plugins/
│   ├── woocommerce/         # WooCommerce plugin
│   └── shopify/             # Shopify app
│
├── infrastructure/
│   ├── docker/              # Dockerfiles
│   ├── terraform/           # IaC
│   └── k8s/                 # Kubernetes manifests
│
├── docs/                    # Documentation
├── scripts/                 # Utility scripts
├── .github/                 # GitHub Actions
├── docker-compose.yml       # Local dev services
├── package.json             # Root package.json
└── README.md
```

---

## Common Tasks

### Create a New API Endpoint

```bash
# Generate module
nest generate module payments

# Generate controller
nest generate controller payments

# Generate service
nest generate service payments

# Generate DTO
# Manually create: src/modules/payments/dto/create-payment.dto.ts
```

### Add a Database Table

```bash
# 1. Create entity file
# src/modules/payments/entities/payment.entity.ts

# 2. Generate migration
npm run migration:generate -- -n CreatePaymentsTable

# 3. Run migration
npm run migration:run
```

### Add a New Frontend Page

```bash
# Create page file (Next.js 14 App Router)
# app/(dashboard)/payments/page.tsx

# Add to navigation
# components/navigation.tsx
```

### Test API Endpoints

```bash
# Using curl
curl http://localhost:4000/api/v1/health

# Using Postman
# Import collection from: docs/postman/marblepay.json

# Using automated tests
npm run test:api
```

---

## Testing

### Run All Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Run Specific Tests

```bash
# Test specific module
npm run test -- payments

# Watch mode
npm run test:watch

# Debug mode
npm run test:debug
```

### Linting & Formatting

```bash
# Lint
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

---

## Debugging

### Backend (NestJS)

**VS Code**: Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug API",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev:api:debug"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### Frontend (Next.js)

**VS Code**: Add to `launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Frontend",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "dev:web"],
  "console": "integratedTerminal"
}
```

### Database Queries

```bash
# Enable query logging in .env
LOG_LEVEL=debug

# View slow queries
# Check logs/sql.log
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 4000
lsof -ti:4000

# Kill process
kill -9 <PID>

# Or change port in .env
API_PORT=4001
```

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check connection string
psql "postgresql://marblepay:password@localhost:5432/marblepay_dev"

# Reset database
npm run db:reset
```

### Redis Connection Failed

```bash
# Check if Redis is running
docker exec -it marblepay-redis redis-cli ping

# Restart Redis
docker-compose restart redis
```

### Migration Errors

```bash
# Drop all tables and re-run
npm run migration:drop
npm run migration:run

# Or reset entire database
npm run db:reset
```

### NPM Install Errors

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## Development Workflow

### 1. Daily Routine

```bash
# Pull latest changes
git pull origin main

# Install dependencies (if package.json changed)
npm install

# Run migrations (if new)
npm run migration:run

# Start dev servers
npm run dev
```

### 2. Creating a Feature

```bash
# Create feature branch
git checkout -b feature/add-payment-refunds

# Make changes
# ... code ...

# Run tests
npm run test

# Commit changes
git add .
git commit -m "feat: add payment refunds"

# Push and create PR
git push origin feature/add-payment-refunds
```

### 3. Code Review Checklist

- [ ] Tests pass (`npm run test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Types are correct (`npm run type-check`)
- [ ] Documentation updated
- [ ] Migration included (if schema changed)
- [ ] No sensitive data in code
- [ ] Error handling added
- [ ] Logging added

---

## Useful Commands

### Database

```bash
npm run migration:generate -- -n MigrationName  # Generate migration
npm run migration:run                           # Run migrations
npm run migration:revert                        # Revert last migration
npm run db:reset                                # Drop all tables & re-migrate
npm run seed                                    # Seed test data
```

### Development

```bash
npm run dev                 # Start all services
npm run dev:api             # Start backend only
npm run dev:web             # Start frontend only
npm run dev:watcher         # Start blockchain watcher
```

### Testing

```bash
npm run test                # Unit tests
npm run test:watch          # Watch mode
npm run test:cov            # Coverage report
npm run test:e2e            # End-to-end tests
```

### Code Quality

```bash
npm run lint                # Run ESLint
npm run lint:fix            # Fix ESLint issues
npm run format              # Format with Prettier
npm run type-check          # TypeScript type checking
```

### Build & Deploy

```bash
npm run build               # Build all packages
npm run build:api           # Build backend
npm run build:web           # Build frontend
npm run start:prod          # Start production server
```

---

## Next Steps

1. ✅ Complete setup (you are here)
2. 📖 Read [Architecture docs](./docs/ARCHITECTURE.md)
3. 🎯 Pick a task from [Roadmap](./docs/ROADMAP.md)
4. 💻 Start coding!
5. 🧪 Write tests
6. 📝 Update documentation
7. 🚀 Create pull request

---

## Resources

### Documentation
- [Architecture](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API_REFERENCE.md)
- [Webhooks](./docs/WEBHOOKS.md)
- [Compliance](./docs/COMPLIANCE.md)
- [Roadmap](./docs/ROADMAP.md)

### External Docs
- [NestJS](https://docs.nestjs.com/)
- [Next.js](https://nextjs.org/docs)
- [TypeORM](https://typeorm.io/)
- [ethers.js](https://docs.ethers.org/)

### Community
- **Slack**: #marblepay-dev
- **GitHub**: [Issues](https://github.com/your-org/marblepay/issues)
- **Email**: dev@marblepay.io

---

## Need Help?

- 🐛 **Bug?** Open an issue on GitHub
- 💡 **Feature idea?** Start a discussion
- ❓ **Question?** Ask in Slack #marblepay-dev
- 📧 **Private?** Email dev@marblepay.io

---

**Happy coding!** 🚀

