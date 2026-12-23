import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const PORT = Number(process.env.PORT || 4173);

function extractThemeHtml(readmeHtml, mode, nonce) {
  // Replace each <picture>...</picture> with the forced light or dark <img> at GitHub's README widths.
  return readmeHtml.replace(/<picture>[\s\S]*?<\/picture>/g, (block) => {
    const srcMatch = block.match(new RegExp(`srcset="([^"]*-${mode}\\.svg)"`));
    const altMatch = block.match(/alt="([^"]*)"/);
    const widthMatch = block.match(/width="([^"]*)"/);
    const src = srcMatch ? `/${srcMatch[1]}?v=${nonce}` : '';
    const alt = altMatch ? altMatch[1] : '';
    const width = widthMatch ? widthMatch[1] : '100%';
    return `<img alt="${alt}" src="${src}" width="${width}">`;
  });
}

async function buildPage(nonce) {
  const readme = await fs.readFile(README_PATH, 'utf8');
  const lightHtml = extractThemeHtml(readme, 'light', nonce);
  const darkHtml = extractThemeHtml(readme, 'dark', nonce);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>GitHub Profile README Preview</title>
  <style>
    :root {
      --bg-light: #f6f8fa;
      --bg-dark: #010409;
      --fg-light: #1f2328;
      --fg-dark: #e6edf3;
      --muted-light: #656d76;
      --muted-dark: #8d96a0;
      --border-light: #d0d7de;
      --border-dark: #30363d;
      --btn-light: #ffffff;
      --btn-dark: #161b22;

      --bg: var(--bg-light);
      --fg: var(--fg-light);
      --muted: var(--muted-light);
      --border: var(--border-light);
      --btn: var(--btn-light);

      color-scheme: light dark;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg: var(--bg-dark);
        --fg: var(--fg-dark);
        --muted: var(--muted-dark);
        --border: var(--border-dark);
        --btn: var(--btn-dark);
      }
    }

    @supports (color: light-dark(white, black)) {
      :root {
        --bg: light-dark(var(--bg-light), var(--bg-dark));
        --fg: light-dark(var(--fg-light), var(--fg-dark));
        --muted: light-dark(var(--muted-light), var(--muted-dark));
        --border: light-dark(var(--border-light), var(--border-dark));
        --btn: light-dark(var(--btn-light), var(--btn-dark));
      }
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 64px;
      background: var(--bg);
      color: var(--fg);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }

    .toolbar {
      max-width: 928px;
      margin: 0 auto 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      background: var(--btn);
      border: 1px solid var(--border);
      border-radius: 10px;
    }

    .toolbar h1 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }

    .toolbar small {
      color: var(--muted);
      display: block;
      font-size: 12px;
    }

    .controls {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    button {
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--btn);
      color: var(--fg);
      font: inherit;
      cursor: pointer;
    }

    button[aria-pressed="true"] {
      border-color: #e1141a;
      box-shadow: inset 0 0 0 1px #e1141a;
      font-weight: 600;
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 32px;
      align-items: center;
    }

    .gh-shell {
      width: 100%;
      max-width: 928px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid;
    }

    .gh-shell[data-mode="light"] {
      color-scheme: light;
      background: #ffffff;
      border-color: #d0d7de;
      color: #1f2328;
    }

    .gh-shell[data-mode="dark"] {
      color-scheme: dark;
      background: #0d1117;
      border-color: #30363d;
      color: #e6edf3;
    }

    .gh-header {
      padding: 10px 16px;
      font-size: 12px;
      font-weight: 600;
      border-bottom: 1px solid;
      display: flex;
      justify-content: space-between;
    }

    .gh-shell[data-mode="light"] .gh-header {
      background: #f6f8fa;
      border-color: #d0d7de;
      color: #57606a;
    }

    .gh-shell[data-mode="dark"] .gh-header {
      background: #161b22;
      border-color: #30363d;
      color: #8b949e;
    }

    /* Matches GitHub profile README .markdown-body max width (~896px inside 16px padding). */
    .markdown-body {
      max-width: 896px;
      margin: 0 auto;
      padding: 24px 16px;
    }

    .markdown-body p {
      margin: 0 0 10px;
      text-align: center;
      line-height: 0;
    }

    .markdown-body p:last-child {
      margin-bottom: 0;
    }

    .markdown-body a {
      text-decoration: none;
    }

    .markdown-body img {
      display: inline-block;
      vertical-align: top;
      max-width: 100%;
      height: auto;
    }

    .hidden {
      display: none !important;
    }
  </style>
</head>
<body>
  <header class="toolbar">
    <div>
      <h1>GitHub Profile README Preview</h1>
      <small>Rendered at GitHub's 896px README width · Light &amp; Dark</small>
    </div>
    <div class="controls">
      <button type="button" data-view="both" aria-pressed="true">Both</button>
      <button type="button" data-view="light" aria-pressed="false">Light only</button>
      <button type="button" data-view="dark" aria-pressed="false">Dark only</button>
      <button type="button" id="replay">Replay animations</button>
    </div>
  </header>

  <main class="stack">
    <section class="gh-shell" data-mode="light">
      <div class="gh-header">
        <span>README.md — Light mode</span>
        <span>GitHub #ffffff canvas · 896px</span>
      </div>
      <div class="markdown-body">${lightHtml}</div>
    </section>

    <section class="gh-shell" data-mode="dark">
      <div class="gh-header">
        <span>README.md — Dark mode</span>
        <span>GitHub #0d1117 canvas · 896px</span>
      </div>
      <div class="markdown-body">${darkHtml}</div>
    </section>
  </main>

  <script>
    const buttons = document.querySelectorAll('button[data-view]');
    const lightEl = document.querySelector('[data-mode="light"]');
    const darkEl = document.querySelector('[data-mode="dark"]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        lightEl.classList.toggle('hidden', view === 'dark');
        darkEl.classList.toggle('hidden', view === 'light');
      });
    });

    document.getElementById('replay').addEventListener('click', () => {
      const ts = Date.now();
      document.querySelectorAll('.markdown-body img').forEach((img) => {
        const base = img.getAttribute('src').split('?')[0];
        img.setAttribute('src', base + '?v=' + ts);
      });
    });
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const html = await buildPage(Date.now());
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
      return;
    }

    if (url.pathname.startsWith('/profile/cards/') && url.pathname.endsWith('.svg')) {
      const fileName = path.basename(url.pathname);
      const filePath = path.join(CARDS_DIR, fileName);
      if (path.dirname(filePath) !== CARDS_DIR) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const svg = await fs.readFile(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(svg);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(err.message || 'Server error');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview running at http://127.0.0.1:${PORT}`);
});
