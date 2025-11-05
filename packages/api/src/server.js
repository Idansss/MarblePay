const http = require('node:http');
const { URL } = require('node:url');

const PORT = process.env.API_PORT ? Number(process.env.API_PORT) : 4000;

const routes = {
  '/health': (req, res) => {
    sendJson(res, { status: 'ok', service: 'api', timestamp: new Date().toISOString() });
  },
  '/api/status': (req, res) => {
    sendJson(res, {
      name: 'MarblePay API (prototype)',
      version: '0.1.0',
      uptimeSeconds: process.uptime(),
      message: 'Backend service bootstrapped successfully.',
    });
  },
};

function sendJson(res, payload, statusCode = 200) {
  const responseBody = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(responseBody),
    'Access-Control-Allow-Origin': '*',
  });
  res.end(responseBody);
}

function sendNotFound(res) {
  sendJson(
    res,
    {
      statusCode: 404,
      error: 'Not Found',
      message: 'The requested resource could not be found on this prototype API.',
    },
    404,
  );
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    sendNotFound(res);
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const handler = routes[url.pathname];

  if (handler) {
    handler(req, res);
    return;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  sendNotFound(res);
});

server.listen(PORT, () => {
  console.log(`[api] Server listening on http://localhost:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('[api] Received SIGTERM, shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[api] Received SIGINT, shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
});
