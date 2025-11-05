# MarblePay Compliance Guide

## Overview

MarblePay operates as a regulated Virtual Asset Service Provider (VASP) in Nigeria, adhering to:
- **SEC Nigeria** - Virtual Assets framework
- **CBN** - VASP designated account guidelines
- **FATF** - Travel Rule & Virtual Assets Guidance
- **NDPA 2023** - Nigeria Data Protection Act

This guide explains how MarblePay ensures compliance and what merchants need to know.

---

## 1. Regulatory Framework (Nigeria)

### SEC Nigeria - Virtual Assets Registration

**Status**: MarblePay is registered with SEC Nigeria under the Virtual Assets framework.

**Requirements**:
- ✅ SEC license for digital asset operations
- ✅ AML/CFT compliance program
- ✅ Customer due diligence (CDD) procedures
- ✅ Transaction monitoring and reporting
- ✅ Annual audits and reporting

**Merchant Impact**:
- Merchants undergo KYB verification before going live
- Beneficial owners (>10% ownership) require KYC
- Ongoing transaction monitoring for suspicious activity

**Resources**:
- [SEC Nigeria](https://sec.gov.ng/)
- [SEC Rules on Digital Assets](https://sec.gov.ng/rules-on-digital-assets/)

---

### CBN - VASP Bank Account Guidelines

**Status**: MarblePay maintains designated bank accounts per CBN guidelines.

**Key Rules**:
- Banks can service VASPs (with SEC license)
- Banks cannot trade crypto themselves
- Designated accounts for VASP operations only
- Reporting requirements to CBN

**How It Works**:
- MarblePay holds segregated accounts for merchant funds
- NGN settlements processed through CBN-compliant banks
- Fiat off-ramp partners (Yellow Card, Transak) are also regulated

**Resources**:
- [CBN Circular on Virtual Assets](https://www.cbn.gov.ng/)

---

### FATF - Travel Rule Compliance

**What Is It?**
The FATF Travel Rule (Recommendation 16) requires VASPs to:
1. Obtain originator information (sender)
2. Obtain beneficiary information (recipient)
3. Transmit this data with transactions ≥ threshold (USD/EUR 1,000)

**MarblePay Implementation**:

#### For Incoming Payments (Customer → Merchant)
- **Originator**: Customer (we collect email, name during checkout)
- **Beneficiary**: Merchant (we have full KYB data)
- **Data transmitted**: Via TRM Travel Rule API to counterparty VASPs

#### For Settlements (MarblePay → Merchant Wallet)
- **Originator**: MarblePay (our VASP details)
- **Beneficiary**: Merchant (from KYB records)
- **Data transmitted**: If threshold met, we transmit via Travel Rule network

#### For Fiat Off-Ramp (Crypto → NGN Bank)
- **Originator**: Merchant (from KYB)
- **Beneficiary**: Merchant's bank account
- **Partner cooperation**: Yellow Card/Transak handle their side of Travel Rule

**Merchant Action Required**:
- Provide accurate business information during onboarding
- Ensure wallet addresses are controlled by your business
- Update KYB info if ownership changes

**Resources**:
- [FATF Virtual Assets Guidance](https://www.fatf-gafi.org/publications/fatfrecommendations/documents/guidance-rba-virtual-assets-2021.html)
- [TRM Labs Travel Rule](https://www.trmlabs.com/products/travel-rule)

---

### NDPA 2023 - Nigeria Data Protection Act

**Status**: MarblePay is NDPA-compliant with NDPC oversight.

**Data We Collect**:
- **Merchants**: Business name, BVN (directors), bank details, contact info
- **Customers**: Email, IP address, wallet address, transaction data

**Your Rights**:
- **Access**: Request copy of your data
- **Rectification**: Correct inaccurate data
- **Erasure**: Request deletion (subject to legal retention)
- **Portability**: Export your data in machine-readable format

**Data Retention**:
- **Transaction records**: 7 years (AML requirement)
- **KYB documents**: 7 years post-relationship
- **Operational logs**: 1 year

**Security Measures**:
- Encryption at rest (AES-256) and in transit (TLS 1.3)
- Access controls and audit logs
- Regular security audits
- Data Protection Officer (DPO) appointed

**Resources**:
- [NDPC Nigeria](https://ndpc.gov.ng/)
- [NDPA 2023 Full Text](https://ndpc.gov.ng/ndpa-2023)

---

## 2. Merchant Onboarding (KYB/KYC)

### Required Information

#### Business Information
- Legal business name
- Business registration number (RC number)
- Business address
- Industry/sector
- Website/online presence
- Estimated monthly transaction volume

#### Directors & Beneficial Owners
For each person owning **>10%** or controlling the business:
- Full name
- BVN (Bank Verification Number)
- Date of birth
- Residential address
- Government-issued ID (Driver's License, National ID, International Passport)
- Proof of address (utility bill, bank statement)
- Selfie + liveness check

#### Bank Account (for NGN settlements)
- Bank name
- Account number
- Account name (must match business name)

#### Supporting Documents
- **Certificate of Incorporation** (CAC)
- **Memorandum & Articles of Association**
- **Board Resolution** (authorizing crypto transactions)
- **Proof of Business Address** (utility bill, lease agreement)
- **Tax Identification Number** (TIN)

---

### Verification Process

**Timeline**: 3-5 business days for standard applications

**Steps**:
1. **Submit application** via merchant dashboard
2. **Document upload** (PDF, max 10MB per file)
3. **Liveness check** for directors (via Smile Identity)
4. **AML screening** (sanctions, PEP, adverse media)
5. **Manual review** by compliance team
6. **Approval or request for clarification**

**Reasons for Rejection**:
- Incomplete or illegible documents
- Business in high-risk jurisdiction
- Directors on sanctions lists
- Mismatch between declared and actual ownership
- Previous fraud or AML violations

---

## 3. Transaction Monitoring & AML

### What We Monitor

**Automated Checks** (every transaction):
- **Address screening**: Source and destination addresses checked against:
  - OFAC sanctions list
  - UN sanctions list
  - EU sanctions list
  - Known terrorist financing addresses
  - Darknet marketplace addresses
  - Ransomware addresses
- **Cluster analysis**: Connection to risky entities
- **Velocity limits**: Unusual transaction patterns
- **Geolocation**: High-risk jurisdictions

**Risk Scoring**:
- **Low risk** (0-30): Automatic approval
- **Medium risk** (31-70): Enhanced monitoring
- **High risk** (71-100): Manual review required
- **Blocked** (sanctions hit): Transaction rejected

---

### Suspicious Activity Reporting (SAR)

**When We File a SAR**:
- Transactions linked to sanctioned entities
- Structuring (breaking up transactions to avoid limits)
- Rapid movement of funds (possible money laundering)
- Transactions inconsistent with merchant's business model
- Customer refuses to provide Travel Rule information

**Merchant Obligations**:
- Respond promptly to compliance inquiries
- Provide additional documentation if requested
- Do NOT disclose SAR filing to customers (tipping off is illegal)

**Consequences of Non-Compliance**:
- Account suspension
- Funds held pending investigation
- Termination of service
- Referral to law enforcement

---

### Restricted Activities

**You MAY NOT use MarblePay for**:
- ❌ Gambling or betting services (unlicensed)
- ❌ Adult content or services
- ❌ Sale of illegal goods (drugs, weapons, counterfeit)
- ❌ Pyramid schemes or MLMs
- ❌ ICOs or token sales (unless SEC-approved)
- ❌ Mixer/tumbler services
- ❌ High-risk jurisdictions (FATF blacklist countries)
- ❌ Unregistered money transmission
- ❌ P2P exchanges without license

**High-Risk Industries** (require enhanced due diligence):
- Forex/binary options
- Cryptocurrency exchanges
- Remittance services
- Precious metals dealers
- Art/collectibles

---

## 4. Merchant Compliance Responsibilities

### During Onboarding
- ✅ Provide accurate, complete information
- ✅ Verify all directors/beneficial owners
- ✅ Disclose business model and customer base
- ✅ Confirm compliance with local laws

### Ongoing Obligations
- ✅ **Update KYB info** within 30 days of changes (ownership, directors, address)
- ✅ **Monitor your customers** (know who you're serving)
- ✅ **Report suspicious activity** to MarblePay compliance
- ✅ **Maintain records** of transactions and customer info (7 years)
- ✅ **Respond to inquiries** within 3 business days
- ✅ **Conduct annual compliance review** (self-assessment)

### Prohibited Actions
- ❌ Processing payments for third parties (unless approved sub-merchant)
- ❌ Accepting payments from sanctioned countries
- ❌ Circumventing transaction limits
- ❌ Splitting transactions to avoid Travel Rule
- ❌ Providing false or misleading information

---

## 5. Travel Rule Implementation

### When It Applies
Transactions ≥ **USD 1,000** (or equivalent in other currencies)

### Information We Collect

**Originator (Sender)**:
- Name
- Wallet address
- Account number (if applicable)
- Physical address or national identity number
- Date and place of birth

**Beneficiary (Recipient)**:
- Name (merchant business name)
- Wallet address
- Account number (merchant ID)
- Physical address (business address)

### How to Comply

#### Option 1: Hosted Checkout (Automatic)
- Customer provides information during checkout
- MarblePay handles Travel Rule transmission
- No extra work for merchant

#### Option 2: API Integration
If you're generating your own checkout:

```javascript
// Include Travel Rule data in checkout session
const session = await marblepay.checkout.sessions.create({
  amount: 5000,
  currency: 'USD',
  chain: 'ethereum',
  travelRuleData: {
    originatorName: 'John Doe',
    originatorAddress: '123 Main St, Lagos, Nigeria',
    originatorBirthDate: '1990-01-15',
    originatorWalletAddress: '0x1234...'
  }
});
```

#### Option 3: Manual Review
- If data not provided, transaction is held
- Customer receives email requesting info
- Must respond within 24 hours or payment refunded

### Penalties for Non-Compliance
- Transaction delays
- Account suspension
- Fines (up to NGN 10 million under SEC rules)
- Criminal prosecution (for willful violations)

---

## 6. Data Protection & Privacy

### What We Collect
See [Privacy Policy](https://marblepay.io/privacy) for full details.

**Merchants**:
- Identity data (name, BVN, ID documents)
- Contact data (email, phone, address)
- Financial data (bank account, transaction history)
- Technical data (IP address, device info, API usage)

**Customers** (on behalf of merchants):
- Email address
- Wallet address
- Transaction data
- Payment metadata

### How We Use It
- **Provide services**: Process payments, settlements
- **Compliance**: AML/CFT screening, SAR filing, Travel Rule
- **Fraud prevention**: Risk scoring, velocity checks
- **Customer support**: Resolve disputes, answer inquiries
- **Product improvement**: Analytics, feature development

### Who We Share With
- **Service providers**: Smile Identity (KYC), Chainalysis (AML), AWS (hosting)
- **Fiat partners**: Yellow Card, Transak (for NGN settlements)
- **Regulators**: SEC, CBN, EFCC (when legally required)
- **Law enforcement**: Pursuant to court orders or SAR obligations

### Your Data Rights
- **Access**: Download your data (Dashboard → Settings → Data Export)
- **Rectification**: Update incorrect info (Dashboard → Settings → Profile)
- **Erasure**: Request deletion (email: privacy@marblepay.io)
  - Note: Subject to 7-year AML retention requirement
- **Portability**: Export as JSON (Dashboard → Settings → Data Export)
- **Objection**: Opt out of marketing (unsubscribe link in emails)

**Contact DPO**:
- Email: dpo@marblepay.io
- Response time: 5 business days

---

## 7. Compliance Best Practices for Merchants

### ✅ Do's
1. **Know your customer**: Understand who's paying you and why
2. **Keep records**: Maintain transaction logs, invoices, delivery confirmations
3. **Monitor for anomalies**: Alert MarblePay if you notice unusual patterns
4. **Update KYB promptly**: Changes in ownership, directors, address
5. **Respond quickly**: Compliance inquiries are time-sensitive
6. **Educate your team**: Ensure staff understand AML obligations
7. **Use descriptive payment descriptions**: Help us understand transaction context
8. **Implement internal controls**: Approve large payouts, monitor settlements

### ❌ Don'ts
1. **Don't accept payments from unknown sources**: Verify customer identity
2. **Don't process third-party payments**: Unless approved sub-merchant arrangement
3. **Don't split transactions**: To avoid limits or Travel Rule
4. **Don't ignore compliance requests**: Leads to account suspension
5. **Don't share API keys**: Secure your credentials
6. **Don't use personal wallets**: For business transactions
7. **Don't tip off customers**: About SAR filings or investigations
8. **Don't engage in prohibited activities**: See restricted list above

---

## 8. Audits & Reporting

### Annual Requirements
- **Self-assessment questionnaire**: Due January 31st each year
- **Transaction report**: Summary of volume, customer count, jurisdictions
- **AML program review**: Document updates to policies/procedures
- **Incident report**: Any security breaches, fraud, or AML violations

### External Audits
MarblePay undergoes annual audits by:
- SEC Nigeria (regulatory examination)
- Independent auditor (financial statements)
- Security auditor (SOC 2, ISO 27001)

### What Happens During an Audit
1. **Notice**: 30 days advance notice (except surprise audits)
2. **Document request**: KYB files, transaction records, policies
3. **Interviews**: Compliance officer, management
4. **Findings**: Report of deficiencies or best practices
5. **Remediation**: 90 days to address issues

---

## 9. Compliance Resources

### Internal Tools
- **Compliance Dashboard**: Real-time risk scores, flagged transactions
- **Travel Rule Builder**: Collect/transmit data for large transactions
- **Sanctions Screener**: Check addresses before sending
- **Audit Log**: Review API activity, settlements, user actions

### External Resources
- [FATF Virtual Assets Guidance (PDF)](https://www.fatf-gafi.org/media/fatf/documents/recommendations/Updated-Guidance-VA-VASP.pdf)
- [SEC Nigeria Investors' Portal](https://sec.gov.ng/)
- [CBN Financial Regulation](https://www.cbn.gov.ng/)
- [NDPC Guidelines](https://ndpc.gov.ng/guidelines)
- [Chainalysis Sanctions List](https://www.chainalysis.com/sanctions/)

### Training & Support
- **Compliance Webinars**: Monthly (register via dashboard)
- **Documentation**: [docs.marblepay.io/compliance](https://docs.marblepay.io/compliance)
- **Support Email**: compliance@marblepay.io
- **Response Time**: 1 business day

---

## 10. Incident Reporting

### What to Report
- **Suspected fraud**: Customer chargebacks, stolen cards
- **Security breach**: Unauthorized access to your systems
- **Data leak**: Customer data exposed
- **AML red flags**: Unusual transaction patterns
- **Sanctioned entity**: Discovered after transaction

### How to Report
1. **Email**: compliance@marblepay.io (monitored 24/7)
2. **Dashboard**: Compliance → Report Incident
3. **Phone**: +234-XXX-XXX-XXXX (emergency hotline)

**Response Time**: 
- Critical (fraud, breach): 1 hour
- High (AML): 4 hours
- Medium: 1 business day

### Investigation Process
1. **Acknowledgment**: Within 1 hour
2. **Initial assessment**: 4 hours
3. **Full investigation**: 5 business days
4. **Resolution**: Varies (freeze funds, refund, escalate)
5. **Report to authorities**: If criminal activity

---

## 11. Consequences of Non-Compliance

### Minor Violations
- **Examples**: Late KYB update, minor documentation gaps
- **Penalty**: Warning, 30-day cure period

### Moderate Violations
- **Examples**: Repeated late responses, incomplete Travel Rule data
- **Penalty**: Account suspension (7-30 days), enhanced monitoring

### Severe Violations
- **Examples**: Fraud, money laundering, sanctions evasion, prohibited activities
- **Penalty**: 
  - Immediate account termination
  - Funds held pending investigation
  - Report to SEC, CBN, EFCC
  - Legal action (civil, criminal)
  - Blacklist from future services

### Appeal Process
1. **Submit appeal**: compliance@marblepay.io within 14 days
2. **Review**: Compliance officer + legal team
3. **Decision**: 14 business days
4. **Final**: No further appeal (except to regulator)

---

## 12. FAQ

**Q: How long does KYB verification take?**
A: 3-5 business days for complete applications. Rush processing (24 hours) available for additional fee.

**Q: Can I use MarblePay if I'm not in Nigeria?**
A: Currently, we only serve Nigerian-registered businesses. Pan-African expansion planned for 2026.

**Q: What if my customer is from a sanctioned country?**
A: Transaction will be automatically blocked. Do not process payments from FATF blacklist countries.

**Q: Do I need a separate AML program?**
A: Yes, if you're a marketplace or payment facilitator. Consult with legal/compliance advisor.

**Q: Can I process payments for my customers' customers?**
A: Only with approved sub-merchant arrangement (contact sales).

**Q: What's the Travel Rule threshold?**
A: USD 1,000 equivalent per transaction (not cumulative).

**Q: How do I know if an address is sanctioned?**
A: Use our Sanctions Screener tool (Dashboard → Compliance → Screen Address) or integrate via API.

**Q: Can I batch settlements to avoid Travel Rule?**
A: No. Each logical transaction is evaluated separately. Batching for efficiency is fine, but not to avoid compliance.

**Q: What if I accidentally processed a prohibited payment?**
A: Report immediately to compliance@marblepay.io. Do not process refund without approval.

**Q: Is MarblePay audited?**
A: Yes, annually by SEC Nigeria and independent auditors (SOC 2, ISO 27001).

---

## Contact Compliance Team

**Email**: compliance@marblepay.io  
**Phone**: +234-XXX-XXX-XXXX (business hours: Mon-Fri, 9am-5pm WAT)  
**Emergency**: compliance-emergency@marblepay.io (24/7 for critical incidents)  
**DPO**: dpo@marblepay.io (data protection inquiries)  

**Office**: 
MarblePay Nigeria Limited  
123 Compliance Street, Victoria Island  
Lagos, Nigeria  

---

**Next**: [Security Best Practices](./SECURITY.md) | [Deployment Guide](./DEPLOYMENT.md)

