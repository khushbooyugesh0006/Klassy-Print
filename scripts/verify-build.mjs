import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[Deploy Verification Failed] ${message}`);
  }
}

function readJson(relPath) {
  const fullPath = path.join(rootDir, relPath);
  assert(fs.existsSync(fullPath), `Missing required file: ${relPath}`);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

async function testLocalDistServer() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  const mimeMap = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.json': 'application/json',
    '.svg': 'image/svg+xml'
  };

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const safeRel = path.normalize(reqUrl.pathname).replace(/^(\.\.[/\\])+/, '');
    let targetFile = path.join(distDir, safeRel === '/' ? 'index.html' : safeRel);

    if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
      targetFile = indexHtmlPath;
    }

    const ext = path.extname(targetFile).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeMap[ext] || 'application/octet-stream' });
    fs.createReadStream(targetFile).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const routesToCheck = [
      '/',
      '/shop',
      '/categories',
      '/custom-gifts',
      '/offers',
      '/track-order',
      '/about-us',
      '/contact',
      '/cart',
      '/checkout',
      '/account',
      '/admin',
      '/product?product=test-item'
    ];

    for (const route of routesToCheck) {
      const response = await fetch(`${baseUrl}${route}`);
      assert(response.status === 200, `Route ${route} returned HTTP ${response.status}`);
      const body = await response.text();
      assert(body.includes('<div id="root"></div>'), `Route ${route} missing React mount root`);
    }

    const assetMatches = [...indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    assert(assetMatches.length > 0, 'No compiled /assets/ bundles referenced in dist/index.html');

    for (const assetPath of assetMatches) {
      const assetResponse = await fetch(`${baseUrl}${assetPath}`);
      assert(assetResponse.status === 200, `Asset ${assetPath} returned HTTP ${assetResponse.status}`);
      const buf = await assetResponse.arrayBuffer();
      assert(buf.byteLength > 0, `Asset ${assetPath} is empty`);
    }

    console.log(
      `[OK] Verified ${routesToCheck.length} SPA routes and ${assetMatches.length} compiled assets on local production preview.`
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  console.log('[Klassy Print] Running pre-deployment verification checks...');

  const firebaseJson = readJson('firebase.json');
  const firebaserc = readJson('.firebaserc');
  const appletConfig = readJson('firebase-applet-config.json');

  assert(firebaseJson?.hosting?.public === 'dist', 'firebase.json hosting.public must be "dist"');
  const hasSpaRewrite = Array.isArray(firebaseJson?.hosting?.rewrites)
    && firebaseJson.hosting.rewrites.some((r) => r.source === '**' && r.destination === '/index.html');
  assert(hasSpaRewrite, 'firebase.json must include SPA rewrite "**" -> "/index.html"');
  assert(
    firebaserc?.projects?.default === appletConfig.projectId,
    `.firebaserc default project (${firebaserc?.projects?.default}) must match firebase-applet-config.json (${appletConfig.projectId})`
  );
  assert(fs.existsSync(path.join(rootDir, 'firestore.rules')), 'Missing firestore.rules');
  assert(fs.existsSync(path.join(rootDir, 'storage.rules')), 'Missing storage.rules');

  const indexHtmlPath = path.join(distDir, 'index.html');
  assert(fs.existsSync(indexHtmlPath), 'dist/index.html not found. Run npm run build first.');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  assert(indexHtml.includes('KLASSY PRINT'), 'dist/index.html missing KLASSY PRINT title/content');

  const requiredPublicFiles = [
    'favicon.ico',
    'assets/aistudio/IMG_20260930_180840_5fb29966.jpg'
  ];
  for (const rel of requiredPublicFiles) {
    assert(fs.existsSync(path.join(distDir, rel)), `Missing built public asset: dist/${rel}`);
  }

  await testLocalDistServer();

  console.log('[PASS] All pre-deployment checks succeeded. Build is safe for Firebase Hosting.');
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
