import { chromium } from 'playwright';
import { spawn } from 'child_process';
import zlib from 'zlib';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');

async function measure() {
  console.log('Starting Vite preview server on port 4173...');
  const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], {
    cwd: frontendDir,
    shell: true,
  });

  // Give server 3 seconds to spin up
  await new Promise(r => setTimeout(r, 3000));

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    const downloadedJs = [];

    page.on('response', async (res) => {
      const url = res.url();
      if (url.includes('.js')) {
        try {
          const buffer = await res.body();
          const rawBytes = buffer.length;
          const gzipBytes = zlib.gzipSync(buffer).length;
          const fileName = url.split('/').pop().split('?')[0];
          downloadedJs.push({ url, fileName, rawBytes, gzipBytes });
        } catch (e) {
          // ignore stream errors if any
        }
      }
    });

    console.log('Navigating to http://localhost:4173/ ...');
    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });

    console.log('\n=== ACTUAL FIRST-LOAD JS DOWNLOAD ON "/" ===\n');
    console.log('| Chunk Filename | Raw Size (kB) | Gzip Size (kB) |');
    console.log('|---|:---:|:---:|');

    let totalRaw = 0;
    let totalGzip = 0;

    for (const chunk of downloadedJs) {
      totalRaw += chunk.rawBytes;
      totalGzip += chunk.gzipBytes;
      const rawKb = (chunk.rawBytes / 1024).toFixed(2);
      const gzipKb = (chunk.gzipBytes / 1024).toFixed(2);
      console.log(`| \`${chunk.fileName}\` | ${rawKb} kB | ${gzipKb} kB |`);
    }

    const totalRawKb = (totalRaw / 1024).toFixed(2);
    const totalGzipKb = (totalGzip / 1024).toFixed(2);

    console.log(`| **TOTAL FIRST LOAD** | **${totalRawKb} kB** | **${totalGzipKb} kB** |`);
    console.log(`\nBaseline monolithic JS: 687.73 kB raw, 198.83 kB gzip`);
    console.log(`Actual reduction: ${(687.73 - parseFloat(totalRawKb)).toFixed(2)} kB raw (${(((687.73 - parseFloat(totalRawKb))/687.73)*100).toFixed(1)}%), ${(198.83 - parseFloat(totalGzipKb)).toFixed(2)} kB gzip (${(((198.83 - parseFloat(totalGzipKb))/198.83)*100).toFixed(1)}%)\n`);

  } finally {
    if (browser) await browser.close();
    server.kill();
    // Also kill on windows if needed
    spawn('taskkill', ['/pid', server.pid.toString(), '/f', '/t'], { shell: true });
  }
}

measure().catch(err => {
  console.error(err);
  process.exit(1);
});
