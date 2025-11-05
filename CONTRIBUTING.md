# Contributing to MarblePay

Thank you for your interest in contributing to MarblePay! This document provides guidelines and instructions for contributing.

---

## 📋 Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Commit Messages](#commit-messages)
6. [Pull Request Process](#pull-request-process)
7. [Testing](#testing)
8. [Documentation](#documentation)

---

## Code of Conduct

### Our Pledge
We pledge to make participation in MarblePay a harassment-free experience for everyone, regardless of:
- Age, body size, disability
- Ethnicity, gender identity and expression
- Level of experience, nationality
- Personal appearance, race, religion
- Sexual identity and orientation

### Our Standards
**Positive behavior includes**:
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community

**Unacceptable behavior includes**:
- Trolling, insulting/derogatory comments
- Public or private harassment
- Publishing others' private information
- Other conduct which could reasonably be considered inappropriate

### Enforcement
Violations can be reported to conduct@marblepay.io. All complaints will be reviewed and investigated promptly and fairly.

---

## Getting Started

### Prerequisites
1. Read [GETTING_STARTED.md](./GETTING_STARTED.md)
2. Set up your local development environment
3. Familiarize yourself with the codebase

### Finding Issues to Work On
- Check [GitHub Issues](https://github.com/your-org/marblepay/issues)
- Look for labels:
  - `good first issue` - Great for newcomers
  - `help wanted` - We need assistance
  - `bug` - Something isn't working
  - `enhancement` - New feature or request

### Claiming an Issue
1. Comment on the issue: "I'd like to work on this"
2. Wait for assignment from maintainers
3. Start working only after assignment

---

## Development Workflow

### 1. Fork and Clone
```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR_USERNAME/marblepay.git
cd marblepay

# Add upstream remote
git remote add upstream https://github.com/your-org/marblepay.git
```

### 2. Create a Branch
```bash
# Update main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name

# Or for bug fix
git checkout -b fix/bug-description
```

### 3. Make Changes
- Write code
- Add tests
- Update documentation

### 4. Test Locally
```bash
# Run tests
npm run test

# Run linter
npm run lint

# Type check
npm run type-check
```

### 5. Commit Changes
```bash
# Stage changes
git add .

# Commit with conventional commit message
git commit -m "feat: add new feature"
```

### 6. Push and Create PR
```bash
# Push to your fork
git push origin feature/your-feature-name

# Create pull request on GitHub
```

---

## Coding Standards

### TypeScript

**Use strict type checking**:
```typescript
// ✅ Good
function getUserById(id: string): Promise<User> {
  return userRepository.findOne({ id });
}

// ❌ Bad
function getUserById(id: any): any {
  return userRepository.findOne({ id });
}
```

**Prefer interfaces over types for objects**:
```typescript
// ✅ Good
interface User {
  id: string;
  email: string;
}

// ❌ Bad (unless union/intersection needed)
type User = {
  id: string;
  email: string;
};
```

**Use async/await over Promises**:
```typescript
// ✅ Good
async function getUser() {
  const user = await userRepository.findOne();
  return user;
}

// ❌ Bad
function getUser() {
  return userRepository.findOne().then(user => user);
}
```

---

### Naming Conventions

**Files**:
- Components: `PascalCase.tsx` (e.g., `Button.tsx`)
- Services: `kebab-case.service.ts` (e.g., `payment.service.ts`)
- Utils: `kebab-case.util.ts` (e.g., `format-currency.util.ts`)

**Variables & Functions**:
```typescript
// ✅ camelCase for variables and functions
const userId = 'user_123';
function calculateTotal() {}

// ✅ PascalCase for classes and components
class PaymentService {}
const Button = () => <button />;

// ✅ UPPER_SNAKE_CASE for constants
const API_BASE_URL = 'https://api.marblepay.io';
const MAX_RETRY_ATTEMPTS = 3;
```

---

### Code Organization

**Module structure**:
```
modules/
  payments/
    ├── dto/
    │   ├── create-payment.dto.ts
    │   └── update-payment.dto.ts
    ├── entities/
    │   └── payment.entity.ts
    ├── payments.controller.ts
    ├── payments.service.ts
    ├── payments.module.ts
    └── payments.service.spec.ts
```

**Import order**:
```typescript
// 1. Node built-ins
import crypto from 'crypto';

// 2. External dependencies
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

// 3. Internal modules
import { User } from '@/modules/users/entities/user.entity';
import { formatCurrency } from '@/common/utils/format.util';

// 4. Types
import type { CreatePaymentDto } from './dto/create-payment.dto';
```

---

### Error Handling

**Always use custom exceptions**:
```typescript
// ✅ Good
throw new NotFoundException('Payment not found');
throw new BadRequestException('Invalid amount');

// ❌ Bad
throw new Error('Payment not found');
```

**Handle errors in async functions**:
```typescript
// ✅ Good
async function processPayment() {
  try {
    const payment = await createPayment();
    return payment;
  } catch (error) {
    logger.error('Payment processing failed', error);
    throw new InternalServerErrorException('Payment processing failed');
  }
}

// ❌ Bad
async function processPayment() {
  const payment = await createPayment(); // Unhandled promise rejection
  return payment;
}
```

---

### Comments

**Write self-documenting code first**:
```typescript
// ✅ Good - code is clear
const isPaidInFull = payment.amount === payment.amountReceived;

// ❌ Bad - unnecessary comment
// Check if payment amount equals received amount
const check = payment.amount === payment.amountReceived;
```

**Use comments for complex logic**:
```typescript
// ✅ Good - explains why
// We use exponential backoff to avoid overwhelming the RPC provider
// after a failed blockchain query
const delay = Math.pow(2, attemptNumber) * 1000;
```

**JSDoc for public APIs**:
```typescript
/**
 * Creates a new checkout session
 * 
 * @param dto - Checkout session creation parameters
 * @returns Created checkout session with payment address
 * @throws BadRequestException if amount is invalid
 * @throws InternalServerErrorException if address generation fails
 */
async createCheckoutSession(dto: CreateCheckoutDto): Promise<CheckoutSession> {
  // ...
}
```

---

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/).

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting, no logic change)
- `refactor` - Code refactoring (no feature change)
- `perf` - Performance improvements
- `test` - Adding or updating tests
- `chore` - Maintenance tasks (dependencies, config)
- `ci` - CI/CD changes

### Examples

**Feature**:
```
feat(payments): add refund functionality

Implement refund processing with address re-verification.
Includes webhook events and merchant notifications.

Closes #123
```

**Bug fix**:
```
fix(wallet): prevent duplicate address assignment

Addresses were occasionally assigned to multiple sessions
due to race condition in address pool logic.

Fixes #456
```

**Documentation**:
```
docs(api): update webhook signature verification example

Add TypeScript example for HMAC validation.
```

**Breaking change**:
```
feat(api)!: change checkout session response format

BREAKING CHANGE: The `payTo` field structure has changed.
Migration guide: docs/migrations/v2-checkout.md
```

---

## Pull Request Process

### Before Submitting

1. **Update from main**:
```bash
git checkout main
git pull upstream main
git checkout your-branch
git rebase main
```

2. **Run all checks**:
```bash
npm run lint
npm run type-check
npm run test
npm run test:e2e
```

3. **Update documentation** if needed
4. **Add tests** for new features
5. **Update CHANGELOG.md** (for significant changes)

### PR Title Format
Use conventional commit format:
```
feat(payments): add refund functionality
fix(auth): prevent session hijacking
docs(api): improve webhook examples
```

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Checklist
- [ ] Tests pass locally
- [ ] Linting passes
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
- [ ] Self-review completed
```

### Review Process

1. **Automated checks** must pass (CI/CD)
2. **At least 1 approval** from maintainer
3. **All conversations resolved**
4. **No merge conflicts**

### After Merge

1. Delete your branch:
```bash
git branch -d feature/your-feature
git push origin --delete feature/your-feature
```

2. Update your fork:
```bash
git checkout main
git pull upstream main
git push origin main
```

---

## Testing

### Writing Tests

**Unit tests** (`.spec.ts`):
```typescript
describe('PaymentService', () => {
  let service: PaymentService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [PaymentService],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
  });

  it('should create a payment', async () => {
    const payment = await service.create({ amount: 1000 });
    expect(payment).toBeDefined();
    expect(payment.amount).toBe(1000);
  });
});
```

**E2E tests** (`.e2e-spec.ts`):
```typescript
describe('Payments (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/payments (POST)', () => {
    return request(app.getHttpServer())
      .post('/payments')
      .send({ amount: 1000 })
      .expect(201)
      .expect((res) => {
        expect(res.body.amount).toBe(1000);
      });
  });
});
```

### Test Coverage

- **Minimum**: 70% coverage
- **Target**: 80%+ coverage
- **Critical paths**: 95%+ coverage (auth, payments, wallet)

Check coverage:
```bash
npm run test:cov
```

---

## Documentation

### Code Documentation

**Add JSDoc for**:
- Public APIs
- Complex functions
- Non-obvious business logic

### User Documentation

When adding features, update:
- API_REFERENCE.md
- WEBHOOKS.md (if events added)
- GETTING_STARTED.md (if setup changes)

### Changelog

Update CHANGELOG.md for:
- New features
- Bug fixes
- Breaking changes
- Deprecations

Format:
```markdown
## [Unreleased]

### Added
- New refund functionality (#123)

### Fixed
- Address assignment race condition (#456)

### Changed
- Webhook signature algorithm (BREAKING) (#789)
```

---

## Questions?

- **Slack**: #marblepay-dev
- **Email**: dev@marblepay.io
- **GitHub Discussions**: https://github.com/your-org/marblepay/discussions

---

**Thank you for contributing to MarblePay!** 🚀

