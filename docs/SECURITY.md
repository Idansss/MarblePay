# MarblePay Security Best Practices

## Overview

Security is paramount at MarblePay. This document outlines security best practices, architecture, and incident response procedures.

---

## 1. Security Architecture

### Defense in Depth

```
┌─────────────────────────────────────────────────────────┐
│  Layer 1: Perimeter (WAF, DDoS Protection)              │
├─────────────────────────────────────────────────────────┤
│  Layer 2: API Gateway (Rate Limiting, Auth)             │
├─────────────────────────────────────────────────────────┤
│  Layer 3: Application (Input Validation, Business Logic)│
├─────────────────────────────────────────────────────────┤
│  Layer 4: Data Access (Query Sanitization, ORM)         │
├─────────────────────────────────────────────────────────┤
│  Layer 5: Database (Encryption at Rest, Row-Level)      │
├─────────────────────────────────────────────────────────┤
│  Layer 6: Infrastructure (Network Segmentation, Firewalls)│
└─────────────────────────────────────────────────────────┘
```

### Security Principles
1. **Least Privilege**: Minimal necessary permissions
2. **Defense in Depth**: Multiple security layers
3. **Fail Secure**: Systems fail to safe state
4. **Separation of Duties**: No single point of compromise
5. **Zero Trust**: Verify every request

---

## 2. Authentication & Authorization

### API Key Security

**Generation**:
```typescript
// Strong random generation
import crypto from 'crypto';

function generateApiKey() {
  const randomBytes = crypto.randomBytes(32);
  const prefix = process.env.API_KEY_PREFIX; // mp_live_ or mp_test_
  return `${prefix}${randomBytes.toString('hex')}`;
}
```

**Storage**:
- Hash API keys with bcrypt (12 rounds)
- Store only hashed version in database
- Never log full API keys

**Validation**:
```typescript
async function validateApiKey(key: string) {
  const hashedKey = await bcrypt.hash(key, 12);
  const apiKey = await db.apiKeys.findOne({ hash: hashedKey });
  
  if (!apiKey) throw new UnauthorizedException();
  if (apiKey.expiresAt < new Date()) throw new UnauthorizedException();
  if (!apiKey.active) throw new UnauthorizedException();
  
  return apiKey;
}
```

**Best Practices**:
- ✅ Rotate keys every 90 days
- ✅ Use separate keys for test/live modes
- ✅ Implement key expiration
- ✅ Allow multiple active keys (rotation)
- ✅ Log all API key usage
- ❌ Never expose keys in frontend code
- ❌ Never commit keys to Git

---

### JWT Security

**Configuration**:
```typescript
{
  algorithm: 'HS256',
  expiresIn: '15m', // Short-lived access tokens
  issuer: 'marblepay.io',
  audience: 'api.marblepay.io'
}
```

**Refresh Tokens**:
- Store in httpOnly, secure cookies
- Rotate on every refresh
- Implement refresh token families (detect reuse)
- Blacklist on logout

**Best Practices**:
- ✅ Short access token lifetime (15 min)
- ✅ Refresh tokens in secure cookies
- ✅ Rotate refresh tokens
- ✅ Validate token signature and expiration
- ✅ Check issuer and audience
- ❌ Never store in localStorage (XSS vulnerable)
- ❌ Never include sensitive data in payload

---

### Two-Factor Authentication (2FA)

**Implementation**:
```typescript
import * as speakeasy from 'speakeasy';

// Generate secret
const secret = speakeasy.generateSecret({
  name: 'MarblePay',
  issuer: 'MarblePay'
});

// Verify TOTP
const verified = speakeasy.totp.verify({
  secret: secret.base32,
  encoding: 'base32',
  token: userProvidedCode,
  window: 1 // Allow 1 time step before/after
});
```

**Backup Codes**:
- Generate 10 single-use backup codes
- Hash before storing
- Mark as used after validation

---

## 3. Cryptographic Security

### Encryption at Rest

**Database**:
- PostgreSQL: Transparent Data Encryption (TDE)
- AWS RDS: Enable encryption at creation
- Column-level encryption for PII

**Sensitive Fields**:
```typescript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

function encrypt(plaintext: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Format: iv:authTag:encrypted
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

function decrypt(ciphertext: string): string {
  const [iv, authTag, encrypted] = ciphertext.split(':');
  
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    KEY,
    Buffer.from(iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

**Use Cases**:
- BVN (Bank Verification Number)
- Bank account details
- Private keys (though should use KMS)
- Webhook secrets

---

### Encryption in Transit

**TLS Configuration**:
```nginx
# Minimum TLS 1.2
ssl_protocols TLSv1.2 TLSv1.3;

# Strong cipher suites
ssl_ciphers 'ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';

# Perfect forward secrecy
ssl_prefer_server_ciphers on;
ssl_ecdh_curve secp384r1;

# HSTS
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
```

**Certificate Management**:
- Use Let's Encrypt or AWS ACM
- Auto-renewal 30 days before expiry
- CAA records in DNS

---

### Key Management

**AWS KMS**:
```typescript
import { KMSClient, EncryptCommand, DecryptCommand } from '@aws-sdk/client-kms';

const kms = new KMSClient({ region: 'us-east-1' });

async function encryptWithKMS(plaintext: string) {
  const command = new EncryptCommand({
    KeyId: process.env.AWS_KMS_KEY_ID,
    Plaintext: Buffer.from(plaintext)
  });
  
  const result = await kms.send(command);
  return result.CiphertextBlob.toString('base64');
}
```

**Key Hierarchy**:
```
Master Key (KMS)
  ├─ Data Encryption Key (DEK) for Database
  ├─ Data Encryption Key (DEK) for Files
  └─ Signing Key for JWTs
```

**Rotation**:
- Master keys: Automatic (AWS KMS)
- Data keys: Every 90 days
- API keys: Every 90 days (merchant opt-in)

---

## 4. Blockchain Security

### Private Key Management

**NEVER**:
- ❌ Store private keys in database
- ❌ Log private keys
- ❌ Pass private keys in API responses
- ❌ Use same key across environments

**ALWAYS**:
- ✅ Use KMS or HSM
- ✅ Use MPC for hot wallets (Fireblocks)
- ✅ Multi-sig for cold storage
- ✅ Hardware wallets for high-value keys

**Hot Wallet Security**:
```typescript
// Use Fireblocks SDK (MPC)
import { FireblocksSDK } from 'fireblocks-sdk';

const fireblocks = new FireblocksSDK(
  privateKey, // Loaded from KMS
  apiKey
);

async function signTransaction(tx) {
  return await fireblocks.createTransaction({
    operation: 'TRANSFER',
    source: { type: 'VAULT_ACCOUNT', id: '0' },
    destination: { type: 'ONE_TIME_ADDRESS', oneTimeAddress: tx.to },
    amount: tx.amount,
    assetId: 'USDC'
  });
}
```

---

### Transaction Security

**Validation**:
```typescript
function validateTransaction(tx) {
  // 1. Validate addresses
  if (!ethers.isAddress(tx.to)) throw new Error('Invalid address');
  
  // 2. Check amount
  if (tx.amount <= 0) throw new Error('Invalid amount');
  
  // 3. Verify balance
  const balance = await wallet.getBalance();
  if (balance < tx.amount + gasFee) throw new Error('Insufficient balance');
  
  // 4. Sanity check gas price
  const gasPrice = await provider.getFeeData();
  if (tx.gasPrice > gasPrice.maxFeePerGas * 2) {
    throw new Error('Gas price too high');
  }
  
  // 5. Check destination not blacklisted
  const screening = await chainalysis.screenAddress(tx.to);
  if (screening.risk === 'severe') throw new Error('Address blacklisted');
}
```

**Gas Management**:
- Set maxPriorityFeePerGas limits
- Implement circuit breakers for gas spikes
- Monitor gas usage anomalies

**Front-Running Protection**:
- Use private mempools (Flashbots, Eden)
- Implement slippage protection
- Time-bound transactions

---

### Smart Contract Security

**Interaction Checklist**:
- ✅ Verify contract address before interaction
- ✅ Use well-audited contracts (USDC, USDT)
- ✅ Set gas limits
- ✅ Implement timeouts
- ✅ Handle revert cases

**USDC Contract Addresses** (Verify on-chain):
```typescript
const USDC_CONTRACTS = {
  ethereum: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
  base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  polygon: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174'
};

// Always verify before use
function getUSDCContract(chain: string) {
  const address = USDC_CONTRACTS[chain];
  if (!address) throw new Error('Unsupported chain');
  
  // Verify contract code hash (optional but recommended)
  const codeHash = await provider.getCode(address);
  if (codeHash !== EXPECTED_CODE_HASH) {
    throw new Error('Contract code mismatch');
  }
  
  return new ethers.Contract(address, USDC_ABI, provider);
}
```

---

## 5. Application Security

### Input Validation

**All Inputs Are Hostile**:
```typescript
import { IsString, IsNumber, IsEmail, IsEthereumAddress } from 'class-validator';

class CreateCheckoutDto {
  @IsNumber()
  @Min(100) // Minimum 1 NGN
  @Max(100_000_000_000) // 1 billion kobo = 10M NGN
  amount: number;

  @IsString()
  @Length(3, 3) // ISO 4217
  currency: string;

  @IsEthereumAddress()
  @Optional()
  destinationAddress?: string;
  
  @IsEmail()
  @Optional()
  customerEmail?: string;
}
```

**Sanitization**:
- Strip HTML tags from user input
- Escape special characters in SQL queries (use ORM)
- Validate file uploads (type, size, content)

---

### SQL Injection Prevention

**Use ORM** (TypeORM):
```typescript
// ✅ Good: Parameterized query
const user = await userRepository.findOne({
  where: { email: userInput.email }
});

// ❌ Bad: String concatenation
const user = await query(`SELECT * FROM users WHERE email = '${userInput.email}'`);
```

**Raw Queries** (when needed):
```typescript
// ✅ Use parameters
const result = await dataSource.query(
  'SELECT * FROM payments WHERE merchant_id = $1 AND amount > $2',
  [merchantId, minAmount]
);
```

---

### XSS Prevention

**Content Security Policy**:
```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Avoid unsafe-inline in production
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'wss:', 'https:'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  }
}));
```

**Output Encoding**:
- React escapes by default (JSX)
- Avoid `dangerouslySetInnerHTML`
- Use DOMPurify for rich text

---

### CSRF Protection

**SameSite Cookies**:
```typescript
app.use(session({
  cookie: {
    httpOnly: true,
    secure: true, // HTTPS only
    sameSite: 'strict'
  }
}));
```

**CSRF Tokens**:
```typescript
import * as csurf from 'csurf';

app.use(csurf({ cookie: true }));

// Include in forms
<input type="hidden" name="_csrf" value="{{ csrfToken }}" />
```

---

### Rate Limiting

**API Rate Limits**:
```typescript
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 100 // 100 requests per minute
    })
  ]
})
export class AppModule {}
```

**Custom Rate Limiting**:
```typescript
// Per-merchant limits
@UseGuards(MerchantThrottlerGuard)
@Throttle(1000, 60) // 1000 req/min for merchants
async createCheckout() {}

// IP-based limits for public endpoints
@UseGuards(IpThrottlerGuard)
@Throttle(10, 60) // 10 req/min per IP
async publicEndpoint() {}
```

**Distributed Rate Limiting** (Redis):
```typescript
import { RateLimiterRedis } from 'rate-limiter-flexible';

const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl',
  points: 100,
  duration: 60
});

async function checkRateLimit(key: string) {
  try {
    await rateLimiter.consume(key);
  } catch (error) {
    throw new TooManyRequestsException();
  }
}
```

---

## 6. Infrastructure Security

### Network Security

**VPC Configuration**:
```
┌─────────────────────────────────────────────────┐
│ Public Subnets (Load Balancers, NAT Gateway)    │
├─────────────────────────────────────────────────┤
│ Private Subnets (Application Servers)           │
├─────────────────────────────────────────────────┤
│ Private Subnets (Databases, Redis)              │
└─────────────────────────────────────────────────┘
```

**Security Groups**:
- Whitelist specific IPs for SSH
- Allow only necessary ports (443, 4000)
- Deny all by default, allow explicitly

**Firewall Rules**:
```bash
# Allow HTTPS
ufw allow 443/tcp

# Allow API
ufw allow 4000/tcp

# Allow SSH (specific IP)
ufw allow from 1.2.3.4 to any port 22

# Deny all other
ufw default deny incoming
ufw default allow outgoing
```

---

### DDoS Protection

**Cloudflare**:
- Enable "Under Attack" mode
- Rate limiting rules
- Bot fight mode
- CAPTCHA challenges

**AWS Shield**:
- AWS Shield Standard (free, automatic)
- AWS Shield Advanced (paid, 24/7 support)

**Application-Level**:
- Connection limits
- Request size limits
- Slow loris protection (timeout idle connections)

---

### Container Security

**Docker Best Practices**:
```dockerfile
# Use minimal base image
FROM node:20-alpine

# Run as non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
USER nodejs

# Copy only necessary files
COPY --chown=nodejs:nodejs package*.json ./
RUN npm ci --only=production

COPY --chown=nodejs:nodejs dist ./dist

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node healthcheck.js || exit 1

# Expose port
EXPOSE 4000

CMD ["node", "dist/main.js"]
```

**Image Scanning**:
```bash
# Scan for vulnerabilities
docker scan marblepay/api:latest

# Use Snyk
snyk container test marblepay/api:latest
```

---

## 7. Secrets Management

### Environment Variables

**Never**:
- ❌ Commit .env to Git
- ❌ Hardcode secrets in code
- ❌ Log secrets
- ❌ Pass secrets in URLs

**Always**:
- ✅ Use environment variables
- ✅ Store in secrets manager (AWS Secrets Manager)
- ✅ Rotate regularly
- ✅ Use different secrets per environment

**AWS Secrets Manager**:
```typescript
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

async function getSecret(secretName: string) {
  const client = new SecretsManagerClient({ region: 'us-east-1' });
  const command = new GetSecretValueCommand({ SecretId: secretName });
  
  const response = await client.send(command);
  return JSON.parse(response.SecretString);
}

// Usage
const dbCreds = await getSecret('marblepay/production/database');
```

---

## 8. Monitoring & Incident Response

### Security Monitoring

**What to Monitor**:
- Failed login attempts (5+ in 10 min)
- API key usage anomalies
- High-value transactions (> $50K)
- Rapid wallet address changes
- Unusual IP addresses
- Unexpected API errors (500s)
- Database slow queries
- Hot wallet balance drops

**Alerting**:
```typescript
// Alert on suspicious activity
if (failedLogins > 5 && timeWindow < 600) {
  await alerting.send({
    severity: 'high',
    title: 'Potential brute force attack',
    description: `${failedLogins} failed logins from IP ${ip}`,
    action: 'Block IP and notify security team'
  });
}
```

**Tools**:
- Sentry (error tracking)
- Grafana (metrics, dashboards)
- PagerDuty (on-call alerts)
- Slack (team notifications)

---

### Incident Response Plan

**Severity Levels**:
- **P0 - Critical**: Data breach, unauthorized access, service down
- **P1 - High**: Attempted breach, vulnerability discovered, partial outage
- **P2 - Medium**: Suspicious activity, compliance violation
- **P3 - Low**: Policy violation, minor vulnerability

**Response Steps**:
1. **Detect**: Automated alert or user report
2. **Assess**: Determine severity and impact
3. **Contain**: Isolate affected systems
4. **Eradicate**: Remove threat
5. **Recover**: Restore normal operations
6. **Post-Mortem**: Document lessons learned

**Contact Chain**:
```
P0 Alert → Head of Security (immediate)
         → CTO (within 15 min)
         → CEO (within 30 min)
         → Legal/Compliance (within 1 hour)
         → Customers (if data breach, within 24 hours)
```

---

### Audit Logging

**What to Log**:
- All authentication attempts
- API key creation/rotation/deletion
- Merchant onboarding/approval
- High-value transactions (> $10K)
- Admin actions (user management, config changes)
- Database schema changes
- Deployment events

**Log Format**:
```json
{
  "timestamp": "2025-11-05T15:20:00Z",
  "level": "info",
  "event": "payment.created",
  "actor": {
    "type": "merchant",
    "id": "mch_123",
    "ip": "102.89.23.45"
  },
  "resource": {
    "type": "payment",
    "id": "pay_xyz789",
    "amount": 250000,
    "currency": "NGN"
  },
  "metadata": {
    "userAgent": "...",
    "requestId": "req_abc..."
  }
}
```

**Retention**:
- Security logs: 7 years (compliance requirement)
- Application logs: 1 year
- Debug logs: 30 days

---

## 9. Compliance & Regulatory

### Data Protection (NDPA)

**Personal Data Handling**:
- Minimize collection (only what's needed)
- Encrypt at rest and in transit
- Pseudonymization where possible
- Right to erasure (with AML retention exception)

**Data Breach Notification**:
- Detect breach within 24 hours
- Notify NDPC within 72 hours
- Notify affected individuals within 7 days
- Document breach in incident register

---

### AML/CFT

**Transaction Monitoring Rules**:
- Transactions > $50K → Manual review
- Velocity > 10 tx/hour → Flag for review
- Sanctioned address → Reject + SAR
- High-risk jurisdiction → Enhanced due diligence

**SAR Filing**:
```typescript
async function fileSAR(transaction, reason) {
  const sar = {
    date: new Date(),
    merchant: transaction.merchant,
    transaction: transaction.id,
    amount: transaction.amount,
    reason: reason,
    reportedBy: 'System',
    filedWith: 'EFCC' // Economic and Financial Crimes Commission
  };
  
  await db.sars.create(sar);
  await notifyCompliance(sar);
  
  // DO NOT notify merchant (tipping off is illegal)
}
```

---

## 10. Security Checklist

### Pre-Launch Checklist

#### Infrastructure
- [ ] TLS 1.2+ enforced
- [ ] HSTS enabled
- [ ] Firewall configured
- [ ] DDoS protection active
- [ ] Backup and disaster recovery tested
- [ ] Secrets in secrets manager (not env vars)
- [ ] VPC properly segmented

#### Application
- [ ] All inputs validated
- [ ] SQL injection prevention (ORM)
- [ ] XSS prevention (CSP, output encoding)
- [ ] CSRF protection enabled
- [ ] Rate limiting configured
- [ ] Authentication implemented (JWT + 2FA)
- [ ] Authorization checks on all endpoints
- [ ] Audit logging enabled

#### Blockchain
- [ ] Private keys in KMS/HSM
- [ ] MPC wallet for hot storage
- [ ] Multi-sig for cold storage
- [ ] Address screening integrated
- [ ] Gas price limits set
- [ ] Transaction validation logic

#### Compliance
- [ ] KYB/KYC flow complete
- [ ] Travel Rule implemented
- [ ] Sanctions screening active
- [ ] SAR workflow documented
- [ ] Data protection policy published
- [ ] NDPA compliance verified

#### Monitoring
- [ ] Error tracking (Sentry)
- [ ] Metrics dashboard (Grafana)
- [ ] Alerting configured (PagerDuty)
- [ ] Audit logs retention policy
- [ ] Incident response plan documented

---

## 11. Security Contacts

**Report Security Vulnerability**:
- Email: security@marblepay.io
- Encrypted: Use PGP key (key ID: XXXX)
- Bug bounty: https://marblepay.io/security/bounty

**Incident Hotline**:
- Phone: +234-XXX-XXX-XXXX (24/7)
- Slack: #security-incidents

**Compliance Issues**:
- Email: compliance@marblepay.io
- Response: 1 business day

---

**Remember**: Security is everyone's responsibility. If you see something, say something.

