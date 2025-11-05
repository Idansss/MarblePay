# MarblePay Enterprise Enhancements

## Advanced Features for Market Leadership

This document details enterprise-grade enhancements that will position MarblePay as a best-in-class crypto payment processor, competitive with global leaders like Stripe, Coinbase Commerce, and BitPay.

---

## 1️⃣ GLOBAL AUTHORIZATIONS & RISK ENGINE

### A. Real-Time Geo/IP/Device Scoring ⭐⭐⭐⭐⭐

**Objective**: Multi-dimensional risk assessment at authorization time

#### Implementation Architecture

```typescript
// Authorization Flow
interface AuthorizationRequest {
  sessionId: string;
  amount: string;
  currency: string;
  customerData: {
    email?: string;
    ipAddress: string;
    userAgent: string;
    acceptLanguage: string;
    deviceFingerprint: string; // From FingerprintJS
  };
  merchantId: string;
  metadata: Record<string, any>;
}

interface RiskScore {
  overall: number; // 0-100
  breakdown: {
    geoRisk: number;
    ipRisk: number;
    deviceRisk: number;
    velocityRisk: number;
    merchantRisk: number;
  };
  signals: RiskSignal[];
  decision: 'APPROVE' | 'CHALLENGE' | 'DENY';
  reason?: string;
}

interface RiskSignal {
  type: 'IP_PROXY' | 'TOR_EXIT' | 'DATACENTER' | 'HIGH_RISK_COUNTRY' | 
        'DEVICE_MISMATCH' | 'VELOCITY_BREACH' | 'SANCTIONS_HIT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  score: number;
}
```

#### Geo Scoring
```typescript
class GeoRiskEngine {
  async scoreGeolocation(ip: string): Promise<GeoRiskScore> {
    const geoData = await this.ipGeolocation.lookup(ip);
    
    let score = 0;
    const signals: RiskSignal[] = [];
    
    // 1. Country risk (FATF blacklist, high-risk jurisdictions)
    if (FATF_BLACKLIST.includes(geoData.countryCode)) {
      score += 50;
      signals.push({
        type: 'HIGH_RISK_COUNTRY',
        severity: 'CRITICAL',
        description: `Country ${geoData.country} is on FATF blacklist`,
        score: 50
      });
    }
    
    // 2. Sanctioned regions
    if (SANCTIONED_REGIONS.includes(geoData.region)) {
      score += 30;
      signals.push({
        type: 'SANCTIONS_HIT',
        severity: 'HIGH',
        description: `Region ${geoData.region} is sanctioned`,
        score: 30
      });
    }
    
    // 3. VPN/Proxy detection
    if (geoData.isProxy || geoData.isVPN) {
      score += 20;
      signals.push({
        type: 'IP_PROXY',
        severity: 'MEDIUM',
        description: 'IP is proxy or VPN',
        score: 20
      });
    }
    
    // 4. TOR exit node
    if (await this.isTorExitNode(ip)) {
      score += 40;
      signals.push({
        type: 'TOR_EXIT',
        severity: 'HIGH',
        description: 'IP is TOR exit node',
        score: 40
      });
    }
    
    // 5. Datacenter IP (bot risk)
    if (geoData.isDatacenter) {
      score += 15;
      signals.push({
        type: 'DATACENTER',
        severity: 'MEDIUM',
        description: 'IP is from datacenter (possible bot)',
        score: 15
      });
    }
    
    return {
      score: Math.min(score, 100),
      signals,
      country: geoData.country,
      countryCode: geoData.countryCode,
      city: geoData.city,
      asn: geoData.asn,
      isp: geoData.isp
    };
  }
}
```

#### IP Risk Scoring
```typescript
class IPRiskEngine {
  async scoreIP(ip: string): Promise<IPRiskScore> {
    const [
      reputation,
      blocklists,
      abuseHistory,
      botScore
    ] = await Promise.all([
      this.getIPReputation(ip), // IPQualityScore, MaxMind
      this.checkBlocklists(ip),  // Spamhaus, Barracuda
      this.getAbuseHistory(ip),  // AbuseIPDB
      this.getBotScore(ip)       // DataDome, Cloudflare
    ]);
    
    let score = 0;
    const signals: RiskSignal[] = [];
    
    // Reputation score (0-100, lower is better)
    if (reputation.score > 75) {
      score += 30;
      signals.push({
        type: 'IP_REPUTATION',
        severity: 'HIGH',
        description: `IP has poor reputation score: ${reputation.score}`,
        score: 30
      });
    }
    
    // Blocklists
    if (blocklists.length > 0) {
      score += 25;
      signals.push({
        type: 'IP_BLOCKLISTED',
        severity: 'HIGH',
        description: `IP found on ${blocklists.length} blocklists`,
        score: 25
      });
    }
    
    // Abuse history
    if (abuseHistory.reports > 10) {
      score += 20;
      signals.push({
        type: 'ABUSE_HISTORY',
        severity: 'MEDIUM',
        description: `IP has ${abuseHistory.reports} abuse reports`,
        score: 20
      });
    }
    
    // Bot detection
    if (botScore > 80) {
      score += 35;
      signals.push({
        type: 'BOT_DETECTED',
        severity: 'HIGH',
        description: `High bot probability: ${botScore}%`,
        score: 35
      });
    }
    
    return { score: Math.min(score, 100), signals, details: { reputation, blocklists, abuseHistory, botScore } };
  }
}
```

#### Device Fingerprinting
```typescript
// Frontend (checkout page)
import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';

async function getDeviceFingerprint() {
  const fp = await FingerprintJS.load({ token: process.env.NEXT_PUBLIC_FINGERPRINT_TOKEN });
  const result = await fp.get();
  
  return {
    visitorId: result.visitorId,
    requestId: result.requestId,
    confidence: result.confidence.score,
    browserName: result.browserName,
    browserVersion: result.browserVersion,
    os: result.os,
    osVersion: result.osVersion,
    device: result.device,
    incognito: result.incognito,
    ip: result.ip,
    ipLocation: result.ipLocation
  };
}

// Backend - Device Risk Engine
class DeviceRiskEngine {
  async scoreDevice(fingerprint: DeviceFingerprint, merchantId: string): Promise<DeviceRiskScore> {
    let score = 0;
    const signals: RiskSignal[] = [];
    
    // 1. Device velocity (same device, multiple merchants/sessions)
    const deviceHistory = await this.redis.get(`device:${fingerprint.visitorId}:24h`);
    const sessionCount = deviceHistory ? JSON.parse(deviceHistory).length : 0;
    
    if (sessionCount > 10) {
      score += 25;
      signals.push({
        type: 'DEVICE_VELOCITY',
        severity: 'HIGH',
        description: `Device used in ${sessionCount} sessions in 24h`,
        score: 25
      });
    }
    
    // 2. Incognito mode (higher risk)
    if (fingerprint.incognito) {
      score += 10;
      signals.push({
        type: 'INCOGNITO_MODE',
        severity: 'LOW',
        description: 'Browser in incognito/private mode',
        score: 10
      });
    }
    
    // 3. Device mismatch (IP location != device location)
    if (fingerprint.ipLocation.country !== fingerprint.device.location?.country) {
      score += 15;
      signals.push({
        type: 'DEVICE_MISMATCH',
        severity: 'MEDIUM',
        description: 'IP and device locations do not match',
        score: 15
      });
    }
    
    // 4. Known fraud device
    const fraudCheck = await this.db.fraudDevices.findOne({ visitorId: fingerprint.visitorId });
    if (fraudCheck) {
      score += 50;
      signals.push({
        type: 'KNOWN_FRAUD_DEVICE',
        severity: 'CRITICAL',
        description: 'Device previously flagged for fraud',
        score: 50
      });
    }
    
    // 5. Fingerprint confidence (low = suspicious)
    if (fingerprint.confidence < 0.6) {
      score += 20;
      signals.push({
        type: 'LOW_CONFIDENCE',
        severity: 'MEDIUM',
        description: `Low fingerprint confidence: ${fingerprint.confidence}`,
        score: 20
      });
    }
    
    return { score: Math.min(score, 100), signals, deviceId: fingerprint.visitorId };
  }
}
```

#### Velocity Risk
```typescript
class VelocityRiskEngine {
  async scoreVelocity(
    merchantId: string,
    customerIdentifiers: CustomerIdentifiers
  ): Promise<VelocityRiskScore> {
    const [
      merchantVelocity,
      ipVelocity,
      emailVelocity,
      deviceVelocity
    ] = await Promise.all([
      this.getMerchantVelocity(merchantId),
      this.getIPVelocity(customerIdentifiers.ip),
      this.getEmailVelocity(customerIdentifiers.email),
      this.getDeviceVelocity(customerIdentifiers.deviceId)
    ]);
    
    let score = 0;
    const signals: RiskSignal[] = [];
    
    // 1. Merchant velocity (transactions per hour)
    if (merchantVelocity.txPerHour > merchantVelocity.baseline * 3) {
      score += 20;
      signals.push({
        type: 'MERCHANT_VELOCITY_HIGH',
        severity: 'MEDIUM',
        description: `${merchantVelocity.txPerHour} tx/hour (3x baseline)`,
        score: 20
      });
    }
    
    // 2. IP velocity (unique merchants per IP)
    if (ipVelocity.uniqueMerchants > 5) {
      score += 30;
      signals.push({
        type: 'IP_VELOCITY',
        severity: 'HIGH',
        description: `IP used across ${ipVelocity.uniqueMerchants} merchants today`,
        score: 30
      });
    }
    
    // 3. Email velocity (attempts per email)
    if (emailVelocity.attempts > 3) {
      score += 15;
      signals.push({
        type: 'EMAIL_VELOCITY',
        severity: 'MEDIUM',
        description: `Email used ${emailVelocity.attempts} times today`,
        score: 15
      });
    }
    
    // 4. Device velocity
    if (deviceVelocity.sessions > 10) {
      score += 25;
      signals.push({
        type: 'DEVICE_VELOCITY',
        severity: 'HIGH',
        description: `Device used in ${deviceVelocity.sessions} sessions today`,
        score: 25
      });
    }
    
    return { score: Math.min(score, 100), signals };
  }
}
```

#### Combined Risk Scoring
```typescript
class AuthorizationRiskEngine {
  async scoreAuthorization(request: AuthorizationRequest): Promise<RiskScore> {
    // Parallel risk scoring
    const [geoScore, ipScore, deviceScore, velocityScore, blockchainScore] = 
      await Promise.all([
        this.geoEngine.scoreGeolocation(request.customerData.ipAddress),
        this.ipEngine.scoreIP(request.customerData.ipAddress),
        this.deviceEngine.scoreDevice(request.customerData.deviceFingerprint, request.merchantId),
        this.velocityEngine.scoreVelocity(request.merchantId, request.customerData),
        this.blockchainEngine.scoreWalletRisk(request.walletAddress) // If available
      ]);
    
    // Weighted scoring
    const weights = {
      geo: 0.20,
      ip: 0.25,
      device: 0.20,
      velocity: 0.20,
      blockchain: 0.15
    };
    
    const overallScore = Math.round(
      geoScore.score * weights.geo +
      ipScore.score * weights.ip +
      deviceScore.score * weights.device +
      velocityScore.score * weights.velocity +
      blockchainScore.score * weights.blockchain
    );
    
    // Collect all signals
    const allSignals = [
      ...geoScore.signals,
      ...ipScore.signals,
      ...deviceScore.signals,
      ...velocityScore.signals,
      ...blockchainScore.signals
    ];
    
    // Decision logic
    let decision: 'APPROVE' | 'CHALLENGE' | 'DENY';
    let reason: string | undefined;
    
    if (overallScore >= 75 || allSignals.some(s => s.severity === 'CRITICAL')) {
      decision = 'DENY';
      reason = allSignals.find(s => s.severity === 'CRITICAL')?.description || 'High risk score';
    } else if (overallScore >= 50) {
      decision = 'CHALLENGE';
      reason = 'Medium risk - additional verification required';
    } else {
      decision = 'APPROVE';
    }
    
    // Store authorization decision
    await this.db.authorizationDecisions.create({
      sessionId: request.sessionId,
      merchantId: request.merchantId,
      overallScore,
      breakdown: {
        geoRisk: geoScore.score,
        ipRisk: ipScore.score,
        deviceRisk: deviceScore.score,
        velocityRisk: velocityScore.score,
        blockchainRisk: blockchainScore.score
      },
      signals: allSignals,
      decision,
      reason,
      timestamp: new Date()
    });
    
    return {
      overall: overallScore,
      breakdown: {
        geoRisk: geoScore.score,
        ipRisk: ipScore.score,
        deviceRisk: deviceScore.score,
        velocityRisk: velocityScore.score,
        merchantRisk: 0 // Merchant-specific risk (future)
      },
      signals: allSignals,
      decision,
      reason
    };
  }
}
```

---

### B. Configurable Geo-Fencing ⭐⭐⭐⭐⭐

**Objective**: Let merchants control which countries/regions can transact

#### Implementation

```typescript
// Merchant Geo-Fencing Configuration
interface GeoFenceConfig {
  merchantId: string;
  mode: 'ALLOWLIST' | 'BLOCKLIST';
  countries: string[]; // ISO 3166-1 alpha-2 codes
  regions?: string[]; // Optional: US-CA, US-NY, etc.
  enforcement: 'STRICT' | 'SOFT'; // STRICT=deny, SOFT=flag for review
  exemptions?: {
    ipAddresses?: string[]; // Whitelisted IPs
    emails?: string[]; // Whitelisted emails
  };
}

class GeoFenceEngine {
  async checkGeoFence(
    merchantId: string,
    ipAddress: string,
    email?: string
  ): Promise<GeoFenceResult> {
    const config = await this.getGeoFenceConfig(merchantId);
    if (!config) return { allowed: true }; // No geo-fence configured
    
    const geoData = await this.ipGeolocation.lookup(ipAddress);
    
    // Check exemptions first
    if (config.exemptions) {
      if (config.exemptions.ipAddresses?.includes(ipAddress)) {
        return { allowed: true, reason: 'IP whitelisted' };
      }
      if (email && config.exemptions.emails?.includes(email)) {
        return { allowed: true, reason: 'Email whitelisted' };
      }
    }
    
    let allowed = false;
    
    if (config.mode === 'ALLOWLIST') {
      // Only allow listed countries
      allowed = config.countries.includes(geoData.countryCode);
    } else {
      // Block listed countries
      allowed = !config.countries.includes(geoData.countryCode);
    }
    
    // Region-level check (if configured)
    if (allowed && config.regions && config.regions.length > 0) {
      const regionCode = `${geoData.countryCode}-${geoData.region}`;
      if (config.mode === 'ALLOWLIST') {
        allowed = config.regions.includes(regionCode);
      } else {
        allowed = !config.regions.includes(regionCode);
      }
    }
    
    const result: GeoFenceResult = {
      allowed,
      country: geoData.country,
      countryCode: geoData.countryCode,
      region: geoData.region,
      reason: allowed ? undefined : `Country ${geoData.country} is ${config.mode === 'ALLOWLIST' ? 'not in allowlist' : 'in blocklist'}`
    };
    
    // Log geo-fence hit
    if (!allowed) {
      await this.logGeoFenceViolation(merchantId, ipAddress, geoData, config);
      
      // Notify merchant if enabled
      if (config.notifications?.enabled) {
        await this.notifyMerchant(merchantId, result);
      }
    }
    
    return result;
  }
  
  // Merchant Dashboard API
  async updateGeoFence(merchantId: string, config: GeoFenceConfig): Promise<void> {
    // Validate countries
    const validCountries = config.countries.every(c => ISO_COUNTRIES.includes(c));
    if (!validCountries) {
      throw new BadRequestException('Invalid country codes');
    }
    
    await this.db.geoFenceConfigs.upsert({
      merchantId,
      ...config,
      updatedAt: new Date()
    });
    
    // Invalidate cache
    await this.redis.del(`geofence:${merchantId}`);
  }
}

// Merchant Dashboard UI Component
function GeoFenceSettings() {
  const [mode, setMode] = useState<'ALLOWLIST' | 'BLOCKLIST'>('BLOCKLIST');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  
  return (
    <div>
      <h2>Geo-Fencing</h2>
      <p>Control which countries can make payments to your business</p>
      
      <RadioGroup value={mode} onValueChange={setMode}>
        <Radio value="BLOCKLIST">
          Block specific countries (recommended)
        </Radio>
        <Radio value="ALLOWLIST">
          Only allow specific countries
        </Radio>
      </RadioGroup>
      
      <CountrySelector
        mode={mode}
        selected={selectedCountries}
        onChange={setSelectedCountries}
      />
      
      <Toggle label="Strict enforcement (deny transactions)" />
      <Toggle label="Email notifications on violations" />
      
      <Button onClick={saveConfig}>Save Geo-Fence Settings</Button>
    </div>
  );
}
```

---

### C. Automated Merchant Sanctions Re-Checks ⭐⭐⭐⭐⭐

**Objective**: Continuously monitor merchants & beneficial owners against sanctions lists

#### Implementation

```typescript
class SanctionsMonitoringService {
  // Daily re-check of all active merchants
  @Cron('0 2 * * *') // 2 AM daily
  async dailySanctionsRecheck() {
    const activeMerchants = await this.db.merchants.find({
      status: 'ACTIVE',
      kycStatus: 'VERIFIED'
    });
    
    for (const merchant of activeMerchants) {
      await this.recheckMerchantSanctions(merchant.id);
    }
  }
  
  async recheckMerchantSanctions(merchantId: string): Promise<SanctionsRecheckResult> {
    const merchant = await this.db.merchants.findOne({ id: merchantId });
    const beneficialOwners = await this.db.beneficialOwners.find({ merchantId });
    
    // Parallel sanctions checks
    const checks = [
      this.checkEntity(merchant, 'MERCHANT'),
      ...beneficialOwners.map(bo => this.checkEntity(bo, 'BENEFICIAL_OWNER'))
    ];
    
    const results = await Promise.all(checks);
    const hasHit = results.some(r => r.hit);
    
    if (hasHit) {
      // CRITICAL: Sanctions hit on existing merchant
      await this.handleSanctionsHit(merchant, results);
    }
    
    // Store check result
    await this.db.sanctionsChecks.create({
      merchantId,
      checkDate: new Date(),
      results,
      hasHit,
      listsChecked: ['OFAC', 'UN', 'EU', 'UK_HMT'],
      checkType: 'AUTOMATED_RECHECK'
    });
    
    return { merchantId, hasHit, results };
  }
  
  async checkEntity(
    entity: { name: string; dateOfBirth?: string; nationality?: string },
    entityType: 'MERCHANT' | 'BENEFICIAL_OWNER'
  ): Promise<SanctionsCheckResult> {
    // Check multiple sanctions lists in parallel
    const [ofac, un, eu, uk] = await Promise.all([
      this.checkOFAC(entity),
      this.checkUNSanctions(entity),
      this.checkEUSanctions(entity),
      this.checkUKSanctions(entity)
    ]);
    
    const hits = [ofac, un, eu, uk].filter(r => r.hit);
    const hit = hits.length > 0;
    
    return {
      entityType,
      entityName: entity.name,
      hit,
      hits,
      checkedLists: ['OFAC', 'UN', 'EU', 'UK_HMT'],
      timestamp: new Date()
    };
  }
  
  async handleSanctionsHit(
    merchant: Merchant,
    results: SanctionsCheckResult[]
  ): Promise<void> {
    // 1. Immediately suspend merchant account
    await this.db.merchants.update(
      { id: merchant.id },
      { 
        status: 'SUSPENDED',
        suspensionReason: 'SANCTIONS_HIT',
        suspendedAt: new Date()
      }
    );
    
    // 2. Freeze all pending settlements
    await this.db.settlements.updateMany(
      { merchantId: merchant.id, status: 'PENDING' },
      { status: 'FROZEN', frozenReason: 'SANCTIONS_HIT' }
    );
    
    // 3. File Suspicious Activity Report (SAR)
    await this.compliance.fileSAR({
      merchantId: merchant.id,
      reason: 'SANCTIONS_HIT_POST_ONBOARDING',
      details: results,
      severity: 'CRITICAL',
      filedBy: 'AUTOMATED_SYSTEM'
    });
    
    // 4. Alert compliance team (PagerDuty)
    await this.alerting.critical({
      title: 'SANCTIONS HIT - Active Merchant',
      description: `Merchant ${merchant.businessName} (${merchant.id}) hit sanctions list`,
      details: results,
      action: 'IMMEDIATE_REVIEW_REQUIRED'
    });
    
    // 5. Log for audit
    await this.audit.log({
      event: 'SANCTIONS_HIT_MERCHANT_SUSPENDED',
      merchantId: merchant.id,
      timestamp: new Date(),
      details: results
    });
    
    // DO NOT notify merchant (tipping off is illegal)
  }
}
```

---

### D. Automated Travel Rule Routing ⭐⭐⭐⭐⭐

**Objective**: Intelligently select optimal Travel Rule network per corridor

#### Implementation

```typescript
interface TravelRuleNetwork {
  name: 'TRP' | 'OPENVASP' | 'SYGNA' | 'NOTABENE' | 'SHYFT';
  coverage: string[]; // Country codes
  cost: number; // Per transmission
  reliability: number; // 0-100
  avgLatency: number; // milliseconds
}

const TRAVEL_RULE_NETWORKS: TravelRuleNetwork[] = [
  {
    name: 'TRP',
    coverage: ['US', 'CA', 'GB', 'EU', 'AU', 'SG'],
    cost: 0.10,
    reliability: 95,
    avgLatency: 500
  },
  {
    name: 'NOTABENE',
    coverage: ['US', 'CA', 'EU', 'CH', 'SG', 'HK'],
    cost: 0.15,
    reliability: 98,
    avgLatency: 300
  },
  {
    name: 'SYGNA',
    coverage: ['US', 'TW', 'SG', 'JP', 'KR'],
    cost: 0.12,
    reliability: 92,
    avgLatency: 600
  },
  {
    name: 'SHYFT',
    coverage: ['GLOBAL'], // Fallback
    cost: 0.20,
    reliability: 90,
    avgLatency: 800
  }
];

class TravelRuleRouter {
  async selectOptimalNetwork(
    originator: TravelRuleEntity,
    beneficiary: TravelRuleEntity,
    amount: number,
    currency: string
  ): Promise<TravelRuleNetwork> {
    // 1. Check if Travel Rule applies (threshold check)
    const thresholdUSD = await this.convertToUSD(amount, currency);
    if (thresholdUSD < 1000) {
      return null; // Below threshold, no Travel Rule transmission needed
    }
    
    // 2. Determine corridor (originator country → beneficiary country)
    const corridor = `${originator.country}-${beneficiary.country}`;
    
    // 3. Find networks that cover both countries
    const eligibleNetworks = TRAVEL_RULE_NETWORKS.filter(network => {
      if (network.coverage.includes('GLOBAL')) return true;
      return (
        network.coverage.includes(originator.country) &&
        network.coverage.includes(beneficiary.country)
      );
    });
    
    if (eligibleNetworks.length === 0) {
      throw new Error(`No Travel Rule network available for corridor ${corridor}`);
    }
    
    // 4. Score networks (weighted scoring)
    const scored = eligibleNetworks.map(network => {
      const reliabilityScore = network.reliability;
      const latencyScore = 100 - (network.avgLatency / 10); // Lower latency = higher score
      const costScore = 100 - (network.cost * 100); // Lower cost = higher score
      
      const weightedScore = 
        reliabilityScore * 0.50 +  // Reliability is most important
        latencyScore * 0.30 +       // Speed matters
        costScore * 0.20;           // Cost is least important
      
      return { network, score: weightedScore };
    });
    
    // 5. Select highest scoring network
    const optimal = scored.sort((a, b) => b.score - a.score)[0];
    
    // 6. Log selection for analytics
    await this.analytics.trackTravelRuleRouting({
      corridor,
      selectedNetwork: optimal.network.name,
      score: optimal.score,
      alternatives: scored.map(s => ({ network: s.network.name, score: s.score }))
    });
    
    return optimal.network;
  }
  
  async transmitTravelRuleData(
    network: TravelRuleNetwork,
    originator: TravelRuleEntity,
    beneficiary: TravelRuleEntity,
    transaction: TransactionDetails
  ): Promise<TravelRuleTransmission> {
    const payload: TravelRulePayload = {
      originator: {
        name: originator.name,
        walletAddress: originator.walletAddress,
        legalEntityName: originator.legalEntityName,
        address: originator.address,
        identificationNumber: originator.nationalId,
        dateOfBirth: originator.dateOfBirth,
        country: originator.country
      },
      beneficiary: {
        name: beneficiary.name,
        walletAddress: beneficiary.walletAddress,
        accountNumber: beneficiary.accountNumber,
        legalEntityName: beneficiary.legalEntityName,
        address: beneficiary.address,
        country: beneficiary.country
      },
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        currency: transaction.currency,
        assetType: transaction.assetType, // USDC, USDT, etc.
        blockchain: transaction.blockchain,
        txHash: transaction.txHash,
        timestamp: transaction.timestamp
      },
      vaspInfo: {
        originatorVASP: {
          name: 'MarblePay Nigeria Limited',
          lei: process.env.MARBLEPAY_LEI, // Legal Entity Identifier
          address: 'Lagos, Nigeria',
          registrationNumber: process.env.SEC_REGISTRATION_NUMBER
        },
        beneficiaryVASP: beneficiary.vaspInfo // Lookup from registry
      }
    };
    
    // Transmit via selected network
    let transmissionResult: TravelRuleTransmission;
    
    switch (network.name) {
      case 'NOTABENE':
        transmissionResult = await this.notabeneClient.transmit(payload);
        break;
      case 'TRP':
        transmissionResult = await this.trpClient.transmit(payload);
        break;
      case 'SYGNA':
        transmissionResult = await this.sygnaClient.transmit(payload);
        break;
      case 'SHYFT':
        transmissionResult = await this.shyftClient.transmit(payload);
        break;
      default:
        throw new Error(`Unsupported network: ${network.name}`);
    }
    
    // Store transmission record
    await this.db.travelRuleTransmissions.create({
      transactionId: transaction.id,
      network: network.name,
      originator: payload.originator,
      beneficiary: payload.beneficiary,
      status: transmissionResult.status,
      transmissionId: transmissionResult.id,
      timestamp: new Date(),
      cost: network.cost
    });
    
    // Emit webhook
    await this.webhooks.emit({
      type: 'travel_rule.transmitted',
      data: {
        transactionId: transaction.id,
        network: network.name,
        status: transmissionResult.status
      }
    });
    
    return transmissionResult;
  }
}
```

---

## 2️⃣ TREASURY STRENGTH

### A. Smart Netting & Batching ⭐⭐⭐⭐⭐

**Objective**: Optimize transaction costs for high-volume merchants

#### Implementation

```typescript
interface BatchingStrategy {
  merchantId: string;
  enabled: boolean;
  minBatchSize: number; // Minimum transactions to batch
  maxWaitTime: number; // Maximum seconds to wait before forcing batch
  gasThreshold: number; // Minimum gas price (gwei) to process batch
  chains: string[]; // Ethereum, Base, etc.
}

class TreasuryBatchingEngine {
  // Intelligent batching
  @Cron('*/5 * * * *') // Every 5 minutes
  async processBatches() {
    const eligibleMerchants = await this.getEligibleMerchants();
    
    for (const merchant of eligibleMerchants) {
      await this.processMerchantBatch(merchant);
    }
  }
  
  async processMerchantBatch(merchant: Merchant): Promise<void> {
    const strategy = await this.getBatchingStrategy(merchant.id);
    const pendingSettlements = await this.db.settlements.find({
      merchantId: merchant.id,
      status: 'PENDING',
      chain: { $in: strategy.chains }
    });
    
    // Group by chain and asset
    const grouped = _.groupBy(pendingSettlements, s => `${s.chain}:${s.asset}`);
    
    for (const [key, settlements] of Object.entries(grouped)) {
      const [chain, asset] = key.split(':');
      
      // Check batching criteria
      const shouldBatch = 
        settlements.length >= strategy.minBatchSize ||
        this.oldestSettlement(settlements).age > strategy.maxWaitTime;
      
      if (!shouldBatch) continue;
      
      // Check gas price (only batch if gas is favorable)
      const gasPrice = await this.getGasPrice(chain);
      if (gasPrice > strategy.gasThreshold) {
        this.logger.info(`Skipping batch for ${merchant.id} - gas too high: ${gasPrice} gwei`);
        continue;
      }
      
      // Execute batch
      await this.executeBatch(merchant, chain, asset, settlements);
    }
  }
  
  async executeBatch(
    merchant: Merchant,
    chain: string,
    asset: string,
    settlements: Settlement[]
  ): Promise<BatchTransaction> {
    // Calculate total amount
    const totalAmount = settlements.reduce((sum, s) => sum + parseFloat(s.amount), 0);
    
    // Netting: Check if there are any pending deposits from this merchant
    const pendingDeposits = await this.db.deposits.find({
      merchantId: merchant.id,
      status: 'PENDING',
      chain,
      asset
    });
    
    const totalDeposits = pendingDeposits.reduce((sum, d) => sum + parseFloat(d.amount), 0);
    
    // Net settlement amount (what we actually need to send)
    const netAmount = totalAmount - totalDeposits;
    
    if (netAmount <= 0) {
      // Full netting - no blockchain transaction needed!
      this.logger.info(`Full netting for ${merchant.id} - saved gas fees`);
      
      // Mark settlements as completed (internal accounting)
      await this.db.settlements.updateMany(
        { id: { $in: settlements.map(s => s.id) } },
        { status: 'COMPLETED', method: 'NETTED', completedAt: new Date() }
      );
      
      // Mark deposits as applied
      await this.db.deposits.updateMany(
        { id: { $in: pendingDeposits.map(d => d.id) } },
        { status: 'APPLIED', appliedAt: new Date() }
      );
      
      return {
        type: 'NETTED',
        savings: await this.estimateGasCost(chain, settlements.length)
      };
    }
    
    // Partial netting or no netting - send net amount
    const tx = await this.sendBatchTransaction(
      merchant.walletAddress,
      netAmount,
      chain,
      asset
    );
    
    // Update settlements
    await this.db.settlements.updateMany(
      { id: { $in: settlements.map(s => s.id) } },
      { 
        status: 'PROCESSING',
        batchTxHash: tx.hash,
        batchedAt: new Date()
      }
    );
    
    // Analytics
    await this.analytics.trackBatch({
      merchantId: merchant.id,
      chain,
      asset,
      settlementsCount: settlements.length,
      grossAmount: totalAmount,
      netAmount,
      savings: totalAmount - netAmount,
      gasCost: tx.gasCost,
      txHash: tx.hash
    });
    
    return {
      type: 'BATCH',
      txHash: tx.hash,
      settlementsCount: settlements.length,
      netAmount,
      savings: totalAmount - netAmount
    };
  }
  
  // Merchant Dashboard API
  async enableBatching(merchantId: string, strategy: BatchingStrategy): Promise<void> {
    // Validate merchant volume (only enable for high-volume merchants)
    const monthlyVolume = await this.getMerchantMonthlyVolume(merchantId);
    
    if (monthlyVolume < 10000) { // $10K/month minimum
      throw new BadRequestException(
        'Batching requires minimum $10K monthly volume. Current: $' + monthlyVolume
      );
    }
    
    await this.db.batchingStrategies.upsert({
      merchantId,
      ...strategy,
      enabledAt: new Date()
    });
    
    // Notify merchant
    await this.notifications.send(merchantId, {
      type: 'BATCHING_ENABLED',
      title: 'Smart Batching Enabled',
      message: 'Your settlements will now be batched to save gas fees'
    });
  }
}

// Merchant Dashboard UI
function BatchingSettings() {
  const [enabled, setEnabled] = useState(false);
  const [minBatchSize, setMinBatchSize] = useState(10);
  const [maxWaitTime, setMaxWaitTime] = useState(3600); // 1 hour
  
  const potentialSavings = useEstimatedSavings({ minBatchSize, maxWaitTime });
  
  return (
    <Card>
      <h3>Smart Batching</h3>
      <p>Batch multiple settlements into a single transaction to save on gas fees</p>
      
      <Toggle 
        label="Enable smart batching"
        checked={enabled}
        onChange={setEnabled}
      />
      
      {enabled && (
        <>
          <Slider
            label="Minimum batch size"
            min={5}
            max={50}
            value={minBatchSize}
            onChange={setMinBatchSize}
          />
          
          <Slider
            label="Maximum wait time (minutes)"
            min={30}
            max={360}
            value={maxWaitTime / 60}
            onChange={(v) => setMaxWaitTime(v * 60)}
          />
          
          <Alert variant="success">
            <strong>Estimated monthly savings: ${potentialSavings}</strong>
            <p>Based on your settlement patterns from the last 30 days</p>
          </Alert>
        </>
      )}
      
      <Button onClick={saveBatchingSettings}>Save Settings</Button>
    </Card>
  );
}
```

---

### B. Automated Hedging Triggers (VaR-based) ⭐⭐⭐⭐

**Objective**: Protect treasury from crypto price volatility

#### Implementation

```typescript
interface HedgingStrategy {
  merchantId: string;
  enabled: boolean;
  varThreshold: number; // Value at Risk threshold (USD)
  confidenceLevel: number; // 95%, 99%, etc.
  hedgePercentage: number; // % of exposure to hedge (0-100)
  rebalanceFrequency: 'HOURLY' | 'DAILY' | 'WEEKLY';
  allowedInstruments: ('SPOT' | 'FUTURES' | 'OPTIONS')[];
  maxSlippage: number; // Maximum acceptable slippage (%)
}

class TreasuryHedgingEngine {
  @Cron('0 * * * *') // Every hour
  async evaluateHedgingTriggers() {
    const merchants = await this.db.hedgingStrategies.find({ enabled: true });
    
    for (const strategy of merchants) {
      await this.evaluateMerchantHedge(strategy);
    }
  }
  
  async evaluateMerchantHedge(strategy: HedgingStrategy): Promise<void> {
    // 1. Calculate current exposure
    const exposure = await this.calculateExposure(strategy.merchantId);
    
    // 2. Calculate Value at Risk (VaR)
    const var = await this.calculateVaR(
      exposure,
      strategy.confidenceLevel,
      30 // 30-day lookback
    );
    
    // 3. Check if VaR exceeds threshold
    if (var.amount > strategy.varThreshold) {
      this.logger.warn(
        `VaR threshold breached for merchant ${strategy.merchantId}: ` +
        `${var.amount} > ${strategy.varThreshold}`
      );
      
      // 4. Execute hedge
      await this.executeHedge(strategy, exposure, var);
    }
  }
  
  async calculateExposure(merchantId: string): Promise<TreasuryExposure> {
    // Get merchant's crypto balances across all chains
    const balances = await this.wallet.getMerchantBalances(merchantId);
    
    // Convert to USD
    const prices = await this.getPrices(['USDC', 'USDT', 'ETH', 'BTC']);
    
    const exposureByAsset = balances.map(balance => ({
      asset: balance.asset,
      amount: parseFloat(balance.amount),
      usdValue: parseFloat(balance.amount) * prices[balance.asset],
      chain: balance.chain
    }));
    
    const totalExposure = exposureByAsset.reduce((sum, e) => sum + e.usdValue, 0);
    
    return {
      merchantId,
      totalExposure,
      byAsset: exposureByAsset,
      timestamp: new Date()
    };
  }
  
  async calculateVaR(
    exposure: TreasuryExposure,
    confidenceLevel: number,
    lookbackDays: number
  ): Promise<VaRCalculation> {
    // Historical simulation method
    const historicalReturns = await this.getHistoricalReturns(
      exposure.byAsset.map(e => e.asset),
      lookbackDays
    );
    
    // Calculate portfolio returns
    const portfolioReturns = this.calculatePortfolioReturns(
      exposure.byAsset,
      historicalReturns
    );
    
    // Sort returns (ascending)
    const sortedReturns = portfolioReturns.sort((a, b) => a - b);
    
    // Find VaR at confidence level
    const percentile = (100 - confidenceLevel) / 100;
    const varIndex = Math.floor(sortedReturns.length * percentile);
    const varReturn = sortedReturns[varIndex];
    
    // Convert to dollar amount
    const varAmount = Math.abs(varReturn * exposure.totalExposure);
    
    return {
      amount: varAmount,
      percentage: Math.abs(varReturn * 100),
      confidenceLevel,
      lookbackDays,
      portfolioValue: exposure.totalExposure,
      timestamp: new Date()
    };
  }
  
  async executeHedge(
    strategy: HedgingStrategy,
    exposure: TreasuryExposure,
    var: VaRCalculation
  ): Promise<HedgeExecution> {
    // Calculate hedge size
    const hedgeSize = (var.amount * strategy.hedgePercentage) / 100;
    
    // Determine best hedging instrument
    const instrument = await this.selectHedgingInstrument(
      exposure,
      hedgeSize,
      strategy.allowedInstruments
    );
    
    // Execute hedge trade
    const trade = await this.executeTrade(instrument, hedgeSize, strategy.maxSlippage);
    
    // Record hedge
    await this.db.hedgeTrades.create({
      merchantId: strategy.merchantId,
      varAmount: var.amount,
      hedgeSize,
      instrument: instrument.type,
      trade,
      reason: 'VAR_THRESHOLD_BREACH',
      timestamp: new Date()
    });
    
    // Notify merchant
    await this.notifications.send(strategy.merchantId, {
      type: 'HEDGE_EXECUTED',
      title: 'Treasury Hedge Executed',
      message: `Hedged ${formatCurrency(hedgeSize)} of crypto exposure due to VaR threshold breach`,
      details: { var, hedgeSize, instrument: instrument.type }
    });
    
    return {
      success: true,
      hedgeSize,
      instrument: instrument.type,
      trade
    };
  }
  
  async selectHedgingInstrument(
    exposure: TreasuryExposure,
    hedgeSize: number,
    allowedInstruments: string[]
  ): Promise<HedgingInstrument> {
    // Priority: Futures > Spot > Options
    
    if (allowedInstruments.includes('FUTURES')) {
      // Check if futures market has sufficient liquidity
      const futuresLiquidity = await this.checkFuturesLiquidity(hedgeSize);
      if (futuresLiquidity.sufficient) {
        return {
          type: 'FUTURES',
          contract: futuresLiquidity.bestContract,
          size: hedgeSize
        };
      }
    }
    
    if (allowedInstruments.includes('SPOT')) {
      // Spot conversion (sell crypto, buy stablecoin)
      return {
        type: 'SPOT',
        pair: 'USDC/USD',
        size: hedgeSize
      };
    }
    
    if (allowedInstruments.includes('OPTIONS')) {
      // Buy put options
      const optionsChain = await this.getOptionsChain(exposure.byAsset[0].asset);
      const strike = this.selectPutStrike(optionsChain, exposure.totalExposure);
      
      return {
        type: 'OPTIONS',
        optionType: 'PUT',
        strike,
        expiry: this.calculateExpiry(),
        size: hedgeSize
      };
    }
    
    throw new Error('No suitable hedging instrument available');
  }
}
```

---

### C. Multi-Signature Policy Enforcement ⭐⭐⭐⭐⭐

**Objective**: Secure cold storage moves with hardware attestation

#### Implementation

```typescript
interface MultiSigPolicy {
  merchantId?: string; // null = platform treasury
  walletType: 'HOT' | 'COLD';
  required_signatures: number;
  total_signers: number;
  signers: Signer[];
  thresholds: {
    amount: number; // USD
    requiredSignatures: number;
  }[];
  hardwareRequired: boolean; // Require hardware wallet attestation
  timelock?: number; // Optional timelock (seconds)
}

interface Signer {
  id: string;
  name: string;
  email: string;
  role: 'TREASURY' | 'CFO' | 'CEO' | 'COMPLIANCE';
  publicKey: string;
  hardwareDevice?: {
    type: 'LEDGER' | 'TREZOR' | 'YUBIKEY';
    deviceId: string;
    attestation: string; // Hardware attestation certificate
  };
  lastActive: Date;
}

class MultiSigWalletService {
  // Initiate cold storage transfer
  async initiateColdTransfer(request: ColdTransferRequest): Promise<MultiSigTransaction> {
    const policy = await this.getPolicy(request.walletId);
    
    // 1. Determine required signatures based on amount
    const requiredSigs = this.getRequiredSignatures(request.amount, policy);
    
    // 2. Create pending transaction
    const txId = this.generateTxId();
    const tx = await this.db.multiSigTransactions.create({
      id: txId,
      walletId: request.walletId,
      type: 'COLD_TRANSFER',
      from: request.from,
      to: request.to,
      amount: request.amount,
      asset: request.asset,
      chain: request.chain,
      requiredSignatures: requiredSigs,
      signatures: [],
      status: 'PENDING_SIGNATURES',
      initiatedBy: request.initiatedBy,
      initiatedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h expiry
    });
    
    // 3. Notify signers
    await this.notifySigners(policy.signers, tx);
    
    // 4. If timelock enabled, schedule execution
    if (policy.timelock) {
      await this.scheduleTimelockExecution(tx, policy.timelock);
    }
    
    return tx;
  }
  
  // Sign transaction with hardware attestation
  async signTransaction(
    txId: string,
    signerId: string,
    signature: string,
    hardwareAttestation?: HardwareAttestation
  ): Promise<SignatureResult> {
    const tx = await this.db.multiSigTransactions.findOne({ id: txId });
    if (!tx) throw new NotFoundException('Transaction not found');
    
    if (tx.status !== 'PENDING_SIGNATURES') {
      throw new BadRequestException('Transaction not pending signatures');
    }
    
    const policy = await this.getPolicy(tx.walletId);
    const signer = policy.signers.find(s => s.id === signerId);
    
    if (!signer) throw new UnauthorizedException('Not an authorized signer');
    
    // Verify hardware attestation if required
    if (policy.hardwareRequired) {
      if (!hardwareAttestation) {
        throw new BadRequestException('Hardware attestation required');
      }
      
      await this.verifyHardwareAttestation(
        signer,
        hardwareAttestation,
        tx
      );
    }
    
    // Verify signature
    const messageHash = this.createTransactionHash(tx);
    const isValid = await this.verifySignature(
      messageHash,
      signature,
      signer.publicKey
    );
    
    if (!isValid) {
      throw new BadRequestException('Invalid signature');
    }
    
    // Check for duplicate signature
    if (tx.signatures.some(s => s.signerId === signerId)) {
      throw new BadRequestException('Already signed');
    }
    
    // Add signature
    await this.db.multiSigTransactions.update(
      { id: txId },
      {
        $push: {
          signatures: {
            signerId,
            signature,
            hardwareAttestation,
            signedAt: new Date()
          }
        }
      }
    );
    
    // Check if threshold reached
    const updatedTx = await this.db.multiSigTransactions.findOne({ id: txId });
    
    if (updatedTx.signatures.length >= tx.requiredSignatures) {
      // Threshold reached - execute transaction
      await this.executeMultiSigTransaction(updatedTx);
    }
    
    return {
      success: true,
      signaturesCount: updatedTx.signatures.length,
      requiredSignatures: tx.requiredSignatures,
      thresholdReached: updatedTx.signatures.length >= tx.requiredSignatures
    };
  }
  
  async verifyHardwareAttestation(
    signer: Signer,
    attestation: HardwareAttestation,
    tx: MultiSigTransaction
  ): Promise<void> {
    // Verify device matches registered device
    if (attestation.deviceId !== signer.hardwareDevice?.deviceId) {
      throw new UnauthorizedException('Hardware device mismatch');
    }
    
    // Verify attestation certificate
    const isValidAttestation = await this.verifyAttestationCertificate(
      attestation,
      signer.hardwareDevice.type
    );
    
    if (!isValidAttestation) {
      throw new UnauthorizedException('Invalid hardware attestation');
    }
    
    // Verify transaction was signed on hardware device
    const txHash = this.createTransactionHash(tx);
    const isValidDeviceSignature = await this.verifyDeviceSignature(
      txHash,
      attestation,
      signer.publicKey
    );
    
    if (!isValidDeviceSignature) {
      throw new UnauthorizedException('Transaction not signed on hardware device');
    }
  }
  
  async executeMultiSigTransaction(tx: MultiSigTransaction): Promise<void> {
    try {
      // 1. Update status
      await this.db.multiSigTransactions.update(
        { id: tx.id },
        { status: 'EXECUTING', executingAt: new Date() }
      );
      
      // 2. Construct and broadcast transaction
      const txHash = await this.blockchain.sendTransaction({
        from: tx.from,
        to: tx.to,
        amount: tx.amount,
        asset: tx.asset,
        chain: tx.chain,
        signatures: tx.signatures.map(s => s.signature)
      });
      
      // 3. Update status
      await this.db.multiSigTransactions.update(
        { id: tx.id },
        { 
          status: 'EXECUTED',
          txHash,
          executedAt: new Date()
        }
      );
      
      // 4. Notify all signers
      await this.notifyExecution(tx, txHash);
      
      // 5. Audit log
      await this.audit.log({
        event: 'MULTISIG_TRANSACTION_EXECUTED',
        transactionId: tx.id,
        txHash,
        amount: tx.amount,
        signers: tx.signatures.map(s => s.signerId),
        timestamp: new Date()
      });
      
    } catch (error) {
      await this.db.multiSigTransactions.update(
        { id: tx.id },
        { 
          status: 'FAILED',
          errorMessage: error.message,
          failedAt: new Date()
        }
      );
      
      throw error;
    }
  }
}

// Signer Dashboard UI
function MultiSigApprovalDashboard() {
  const pendingTxs = usePendingMultiSigTransactions();
  
  return (
    <div>
      <h2>Pending Multi-Signature Approvals</h2>
      
      {pendingTxs.map(tx => (
        <Card key={tx.id}>
          <div>
            <strong>Cold Storage Transfer</strong>
            <Badge>Requires {tx.requiredSignatures} signatures</Badge>
          </div>
          
          <div>
            <span>Amount: {formatCrypto(tx.amount, tx.asset)}</span>
            <span>≈ ${formatUSD(tx.amountUSD)}</span>
          </div>
          
          <div>
            <span>From: {truncateAddress(tx.from)}</span>
            <span>To: {truncateAddress(tx.to)}</span>
          </div>
          
          <div>
            <strong>Signatures: {tx.signatures.length} / {tx.requiredSignatures}</strong>
            <Progress value={(tx.signatures.length / tx.requiredSignatures) * 100} />
          </div>
          
          <div>
            {tx.signatures.map(sig => (
              <div key={sig.signerId}>
                ✓ {sig.signerName}
                {sig.hardwareAttestation && <Badge>Hardware Verified</Badge>}
              </div>
            ))}
          </div>
          
          <Button onClick={() => openHardwareSigningModal(tx)}>
            Sign with Hardware Wallet
          </Button>
        </Card>
      ))}
    </div>
  );
}
```

---

## 3️⃣ DEVELOPER EDGE

### A. Typed SDKs (Node/Python/Go) + OpenAPI + GraphQL ⭐⭐⭐⭐⭐

**Implementation**: Create comprehensive SDK suite

```typescript
// Node.js SDK Example
// packages/sdk-node/src/index.ts

import axios, { AxiosInstance } from 'axios';

export interface MarblePayConfig {
  apiKey: string;
  environment?: 'test' | 'live';
  apiVersion?: string;
  timeout?: number;
}

export class MarblePay {
  private client: AxiosInstance;
  
  public checkout: CheckoutResource;
  public payments: PaymentsResource;
  public refunds: RefundsResource;
  public settlements: SettlementsResource;
  public webhooks: WebhooksResource;
  
  constructor(config: MarblePayConfig) {
    const baseURL = config.environment === 'live'
      ? 'https://api.marblepay.io'
      : 'https://api-test.marblepay.io';
    
    this.client = axios.create({
      baseURL: `${baseURL}/${config.apiVersion || 'v1'}`,
      timeout: config.timeout || 30000,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': `marblepay-node/${VERSION}`
      }
    });
    
    // Initialize resources
    this.checkout = new CheckoutResource(this.client);
    this.payments = new PaymentsResource(this.client);
    this.refunds = new RefundsResource(this.client);
    this.settlements = new SettlementsResource(this.client);
    this.webhooks = new WebhooksResource(this.client);
  }
}

// Type-safe checkout resource
class CheckoutResource {
  constructor(private client: AxiosInstance) {}
  
  async create(params: CreateCheckoutParams): Promise<CheckoutSession> {
    const response = await this.client.post<CheckoutSession>(
      '/checkout/sessions',
      params
    );
    return response.data;
  }
  
  async retrieve(id: string): Promise<CheckoutSession> {
    const response = await this.client.get<CheckoutSession>(
      `/checkout/sessions/${id}`
    );
    return response.data;
  }
  
  async list(params?: ListCheckoutParams): Promise<PaginatedResponse<CheckoutSession>> {
    const response = await this.client.get<PaginatedResponse<CheckoutSession>>(
      '/checkout/sessions',
      { params }
    );
    return response.data;
  }
}

// Full type definitions
export interface CreateCheckoutParams {
  amount: number;
  currency: 'NGN' | 'USD';
  settleCurrency?: 'USDC' | 'USDT' | 'NGN';
  chain: 'ethereum' | 'base' | 'solana';
  description: string;
  customerEmail?: string;
  metadata?: Record<string, any>;
  webhookUrl?: string;
  redirectUrl?: string;
  expiryMinutes?: number;
}

export interface CheckoutSession {
  id: string;
  object: 'checkout_session';
  status: 'pending' | 'paid' | 'confirmed' | 'expired';
  amount: number;
  currency: string;
  settleCurrency: string;
  chain: string;
  description: string;
  payTo: {
    chain: string;
    asset: string;
    address: string;
    amount: string;
    qrCode: string;
    networkFee: string;
  };
  expiresAt: string;
  hostedCheckoutUrl: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// Usage
const marblepay = new MarblePay({
  apiKey: process.env.MARBLEPAY_API_KEY!,
  environment: 'test'
});

const session = await marblepay.checkout.create({
  amount: 250000,
  currency: 'NGN',
  chain: 'base',
  description: 'Order #1234'
});

console.log(session.hostedCheckoutUrl);
```

**Python SDK** (similar structure)

```python
# packages/sdk-python/marblepay/__init__.py

from typing import Optional, Dict, Any, List
import requests
from .resources import CheckoutResource, PaymentsResource

class MarblePay:
    def __init__(
        self,
        api_key: str,
        environment: str = 'test',
        api_version: str = 'v1',
        timeout: int = 30
    ):
        base_url = (
            'https://api.marblepay.io'
            if environment == 'live'
            else 'https://api-test.marblepay.io'
        )
        
        self.api_key = api_key
        self.base_url = f"{base_url}/{api_version}"
        self.timeout = timeout
        
        self.checkout = CheckoutResource(self)
        self.payments = PaymentsResource(self)
    
    def _request(
        self,
        method: str,
        endpoint: str,
        data: Optional[Dict] = None,
        params: Optional[Dict] = None
    ) -> Dict[str, Any]:
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json',
        }
        
        response = requests.request(
            method=method,
            url=f"{self.base_url}{endpoint}",
            json=data,
            params=params,
            headers=headers,
            timeout=self.timeout
        )
        
        response.raise_for_status()
        return response.json()

# Usage
from marblepay import MarblePay

mp = MarblePay(api_key='mp_test_...')

session = mp.checkout.create(
    amount=250000,
    currency='NGN',
    chain='base',
    description='Order #1234'
)

print(session['hosted_checkout_url'])
```

**GraphQL Gateway** (for advanced queries)

```graphql
# schema.graphql

type Query {
  merchant(id: ID!): Merchant
  payment(id: ID!): Payment
  payments(
    merchantId: ID
    status: PaymentStatus
    limit: Int
    cursor: String
  ): PaymentConnection!
  
  analytics(
    merchantId: ID!
    dateRange: DateRange!
  ): Analytics!
}

type Mutation {
  createCheckoutSession(input: CreateCheckoutInput!): CheckoutSession!
  createRefund(input: CreateRefundInput!): Refund!
  updateWebhookUrl(merchantId: ID!, url: String!): Merchant!
}

type Subscription {
  paymentUpdated(merchantId: ID!): Payment!
}

type Payment {
  id: ID!
  sessionId: ID!
  txHash: String!
  chain: Chain!
  asset: Asset!
  amount: String!
  status: PaymentStatus!
  confirmations: Int!
  merchant: Merchant!
  createdAt: DateTime!
  confirmedAt: DateTime
}

enum PaymentStatus {
  PENDING
  CONFIRMED
  EXPIRED
  REFUNDED
}
```

---

### B. CLI for Local Testing ⭐⭐⭐⭐⭐

**Create MarblePay CLI**

```bash
# packages/cli/README.md

# MarblePay CLI

Local development tool for testing MarblePay integration

## Installation

npm install -g @marblepay/cli

## Commands

### Initialize Project
marblepay init
marblepay init --typescript

### Test Webhooks Locally
marblepay listen
marblepay listen --forward-to http://localhost:3000/webhooks

### Simulate Blockchain Events
marblepay simulate payment --session cs_abc123
marblepay simulate confirmation --payment pay_xyz789
marblepay simulate failed-payment --session cs_abc123

### Mock Mempool
marblepay mempool start
marblepay mempool add-tx --from 0x123 --to 0x456 --amount 100
marblepay mempool mine-block

### Generate Test Data
marblepay generate merchant
marblepay generate payment --count 10
marblepay generate api-key

### API Testing
marblepay api checkout create --amount 100 --currency USD
marblepay api payment retrieve pay_xyz789

### Logs
marblepay logs --follow
marblepay logs --level error
```

**Implementation**

```typescript
// packages/cli/src/commands/listen.ts

import { Command } from 'commander';
import express from 'express';
import ngrok from 'ngrok';
import axios from 'axios';

export const listenCommand = new Command('listen')
  .description('Listen for webhooks and forward to local server')
  .option('--forward-to <url>', 'Local server URL', 'http://localhost:3000/webhooks')
  .option('--port <port>', 'CLI server port', '4040')
  .action(async (options) => {
    const app = express();
    app.use(express.json());
    
    // Start ngrok tunnel
    console.log('Starting ngrok tunnel...');
    const publicUrl = await ngrok.connect(parseInt(options.port));
    console.log(`✓ Public URL: ${publicUrl}`);
    
    // Register webhook URL with MarblePay
    console.log('Registering webhook URL...');
    await axios.post('https://api-test.marblepay.io/v1/webhook_endpoints', {
      url: `${publicUrl}/webhooks`,
      events: ['*']
    }, {
      headers: { 'Authorization': `Bearer ${process.env.MARBLEPAY_API_KEY}` }
    });
    console.log('✓ Webhook registered');
    
    // Webhook handler
    app.post('/webhooks', async (req, res) => {
      const event = req.body;
      
      console.log('\n📬 Webhook received:');
      console.log(`   Type: ${event.type}`);
      console.log(`   ID: ${event.id}`);
      console.log(`   Data:`, JSON.stringify(event.data, null, 2));
      
      // Forward to local server
      try {
        await axios.post(options.forwardTo, req.body, {
          headers: req.headers
        });
        console.log(`✓ Forwarded to ${options.forwardTo}`);
      } catch (error) {
        console.error(`✗ Forward failed: ${error.message}`);
      }
      
      res.json({ received: true });
    });
    
    app.listen(options.port, () => {
      console.log(`\n✓ CLI listening on port ${options.port}`);
      console.log(`✓ Ready to receive webhooks\n`);
    });
  });
```

---

### C. Hosted Playground ⭐⭐⭐⭐⭐

**Create Interactive Playground**

```typescript
// Platform: playground.marblepay.io

// Features:
// 1. Instant test API keys (no signup needed for playground)
// 2. Interactive API explorer
// 3. Live code examples
// 4. Webhook simulator
// 5. Mock blockchain

// Implementation
app.get('/playground', (req, res) => {
  // Generate ephemeral test API key (expires in 1 hour)
  const playgroundKey = generatePlaygroundKey();
  
  res.render('playground', {
    apiKey: playgroundKey,
    expiresAt: new Date(Date.now() + 3600000)
  });
});

// Playground UI Components:
// - API Explorer (Postman-like interface)
// - Code Generator (Node, Python, cURL, PHP)
// - Webhook Tester (simulate events)
// - Mock Blockchain (instant confirmations)
// - Transaction Visualizer (see payment flow)
```

---

*[Due to length constraints, I'll continue in the next part with sections 4-6: Merchant Tooling, Compliance Automation, and Reliability & Trust]*

Would you like me to continue with the remaining enterprise enhancements (Merchant Tooling, Compliance Automation, and Reliability & Trust)?
