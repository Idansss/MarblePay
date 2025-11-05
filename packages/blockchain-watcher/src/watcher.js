const crypto = require('node:crypto');

const POLL_INTERVAL_MS = process.env.WATCHER_POLL_INTERVAL
  ? Number(process.env.WATCHER_POLL_INTERVAL)
  : 5000;
const CHAINS = (process.env.WATCHER_CHAINS || 'ethereum,base,solana')
  .split(',')
  .map((chain) => chain.trim())
  .filter(Boolean);

let isShuttingDown = false;

function generateMockEvent() {
  const chain = CHAINS[Math.floor(Math.random() * CHAINS.length)];
  const txHash = crypto.randomBytes(16).toString('hex');
  const amount = (Math.random() * 1000).toFixed(2);
  const asset = Math.random() > 0.5 ? 'USDC' : 'USDT';
  const riskScore = Math.floor(Math.random() * 100);

  return {
    id: crypto.randomUUID(),
    chain,
    asset,
    txHash: `0x${txHash}`,
    amount,
    merchantId: `m_${crypto.randomBytes(4).toString('hex')}`,
    observedAt: new Date().toISOString(),
    riskScore,
    status: riskScore > 80 ? 'flagged' : 'clean',
  };
}

function logEvent(event) {
  const level = event.status === 'flagged' ? 'warn' : 'info';
  const prefix = `[watcher] [${level.toUpperCase()}]`;
  console.log(
    `${prefix} ${event.chain.toUpperCase()} ${event.asset} tx ${event.txHash} for merchant ${
      event.merchantId
    } (${event.amount}) :: status=${event.status} risk=${event.riskScore}`,
  );
}

async function poll() {
  if (isShuttingDown) {
    return;
  }

  const event = generateMockEvent();
  logEvent(event);
}

console.log('[watcher] Blockchain watcher prototype started.');
console.log(`[watcher] Monitoring chains: ${CHAINS.join(', ') || 'none configured'}`);
console.log(`[watcher] Poll interval: ${POLL_INTERVAL_MS}ms`);

const interval = setInterval(poll, POLL_INTERVAL_MS);

function shutdown() {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log('[watcher] Shutting down...');
  clearInterval(interval);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
