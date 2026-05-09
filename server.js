const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const root = __dirname;
const dataDir = path.join(root, 'data');
const dataFile = path.join(dataDir, 'matches.json');
const port = Number(process.env.PORT || 8010);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml; charset=utf-8',
};

async function ensureDataFile() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, '[]\n', 'utf8');
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

async function handleApi(req, res, url) {
  if (req.method === 'OPTIONS') {
    send(res, 204, '');
    return;
  }

  if (url.pathname === '/api/matches' && req.method === 'GET') {
    await ensureDataFile();
    const data = await fs.readFile(dataFile, 'utf8');
    send(res, 200, data);
    return;
  }

  if (url.pathname === '/api/matches' && req.method === 'PUT') {
    const body = await readBody(req);
    const parsed = JSON.parse(body || '[]');
    if (!Array.isArray(parsed)) {
      send(res, 400, JSON.stringify({ ok: false, error: 'matches must be an array' }));
      return;
    }
    await ensureDataFile();
    await fs.writeFile(dataFile, JSON.stringify(parsed, null, 2), 'utf8');
    send(res, 200, JSON.stringify({ ok: true, count: parsed.length }));
    return;
  }

  send(res, 404, JSON.stringify({ ok: false, error: 'not found' }));
}

async function handleStatic(req, res, url) {
  const decoded = decodeURIComponent(url.pathname);
  const target = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const file = path.resolve(root, target);

  if (!file.startsWith(root)) {
    send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
    return;
  }

  try {
    const data = await fs.readFile(file);
    send(res, 200, data, mime[path.extname(file).toLowerCase()] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found', 'text/plain; charset=utf-8');
  }
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      await handleStatic(req, res, url);
    }
  } catch (error) {
    send(res, 500, JSON.stringify({ ok: false, error: error.message }));
  }
}).listen(port, '0.0.0.0', () => {
  console.log(`롤 지표 서버 실행 중`);
  console.log(`PC: http://localhost:${port}`);
  console.log(`휴대폰: 같은 와이파이에서 http://PC_IP:${port}`);
});
