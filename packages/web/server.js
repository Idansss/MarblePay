const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');

const PORT = process.env.WEB_PORT ? Number(process.env.WEB_PORT) : 3000;
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:4000';

const indexHtml = fs.readFileSync(path.join(__dirname, 'templates', 'index.html'), 'utf-8');

const server = http.createServer((req, res) => {
  if (!req.url) {
    sendNotFound(res);
    return;
  }

  if (req.url === '/' || req.url === '/index.html') {
    const htmlWithEnv = indexHtml.replace(/\{\{API_BASE_URL\}\}/g, API_BASE_URL);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(htmlWithEnv);
    return;
  }

  if (req.url === '/health') {
    sendJson(res, { status: 'ok', service: 'web', timestamp: new Date().toISOString() });
    return;
  }

  sendNotFound(res);
});

function sendJson(res, payload, statusCode = 200) {
  const responseBody = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(responseBody),
  });
  res.end(responseBody);
}

function sendNotFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
}

server.listen(PORT, () => {
  console.log(`[web] Dashboard prototype available at http://localhost:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('[web] Received SIGTERM, shutting down...');
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('[web] Received SIGINT, shutting down...');
  server.close(() => process.exit(0));
});
