/**
 * Kavach AI Remastered - Brand Asset Generator
 * Generates all brand marks, favicons, PWA icons, and social graph cards
 * from the single source of truth: design/logo-source/kavach-logo-original.png
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendDir, '..');
const sourceLogoPath = path.resolve(repoRoot, 'design/logo-source/kavach-logo-original.png');
const publicDir = path.resolve(frontendDir, 'public');
const brandDir = path.resolve(publicDir, 'brand');
const docsDesignDir = path.resolve(repoRoot, 'docs/design');

// Ensure output directories exist
[brandDir, docsDesignDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

console.log('=== KAVACH BRAND ASSETS GENERATOR ===');
console.log('Source:', sourceLogoPath);

// Create ICO buffer from PNG buffers
function createIco(pngBuffers) {
  // pngBuffers: array of { width, height, buffer }
  const numImages = pngBuffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + numImages * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 for ICO
  header.writeUInt16LE(numImages, 4);

  const dirEntries = [];
  for (const img of pngBuffers) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(img.width >= 256 ? 0 : img.width, 0);
    entry.writeUInt8(img.height >= 256 ? 0 : img.height, 1);
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(img.buffer.length, 8); // size of image data
    entry.writeUInt32LE(offset, 12); // offset of image data
    dirEntries.push(entry);
    offset += img.buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngBuffers.map((b) => b.buffer)]);
}

async function run() {
  if (!fs.existsSync(sourceLogoPath)) {
    throw new Error(`Source logo not found at: ${sourceLogoPath}`);
  }

  // 1. Load original logo
  const original = sharp(sourceLogoPath);
  const metadata = await original.metadata();
  console.log(`Original: ${metadata.width}x${metadata.height}, ${metadata.format}`);

  // Bounding box of shield mark excluding bottom-right watermark:
  // x: 519..1528 (w: 1010), y: 470..1578 (h: 1109)
  const markCrop = {
    left: 519,
    top: 470,
    width: 1010,
    height: 1109,
  };

  // Extract raw pixels of the cropped mark
  const croppedRaw = await sharp(sourceLogoPath)
    .extract(markCrop)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = croppedRaw;
  const pixelCount = info.width * info.height;
  const channels = info.channels; // 4 (RGBA)

  // Clean background extraction:
  // Sample background is ~ [9, 12, 17]
  const bgR = 9, bgG = 12, bgB = 17;
  const transparentBuffer = Buffer.alloc(data.length);
  const ink0Buffer = Buffer.alloc(data.length);

  // --ink-0 color: #07090C (RGB: 7, 9, 12)
  const ink0R = 7, ink0G = 9, ink0B = 12;

  for (let i = 0; i < pixelCount; i++) {
    const idx = i * channels;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

    // Alpha calculation with smooth anti-aliased edge
    let alpha = 255;
    if (dist < 18) {
      alpha = 0;
    } else if (dist < 50) {
      alpha = Math.round(255 * ((dist - 18) / 32));
    }

    // Transparent version
    transparentBuffer[idx] = r;
    transparentBuffer[idx + 1] = g;
    transparentBuffer[idx + 2] = b;
    transparentBuffer[idx + 3] = alpha;

    // Opaque version matched to --ink-0 (#07090C)
    if (alpha === 0) {
      ink0Buffer[idx] = ink0R;
      ink0Buffer[idx + 1] = ink0G;
      ink0Buffer[idx + 2] = ink0B;
      ink0Buffer[idx + 3] = 255;
    } else if (alpha < 255) {
      const a = alpha / 255;
      ink0Buffer[idx] = Math.round(r * a + ink0R * (1 - a));
      ink0Buffer[idx + 1] = Math.round(g * a + ink0G * (1 - a));
      ink0Buffer[idx + 2] = Math.round(b * a + ink0B * (1 - a));
      ink0Buffer[idx + 3] = 255;
    } else {
      ink0Buffer[idx] = r;
      ink0Buffer[idx + 1] = g;
      ink0Buffer[idx + 2] = b;
      ink0Buffer[idx + 3] = 255;
    }
  }

  // 2. Add 8% even padding to make a square mark canvas
  // Base dimension: max(1010, 1109) = 1109. 8% padding = 89px each side.
  // Canvas size = 1109 + 2 * 89 = 1287px.
  const canvasSize = 1287;
  const offsetX = Math.round((canvasSize - info.width) / 2); // (1287 - 1010) / 2 = 138
  const offsetY = Math.round((canvasSize - info.height) / 2); // (1287 - 1109) / 2 = 89

  const croppedTransparentPng = await sharp(transparentBuffer, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  const croppedInk0Png = await sharp(ink0Buffer, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  // Create Master Transparent Canvas (1287x1287)
  const masterTransparent = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: croppedTransparentPng, left: offsetX, top: offsetY }])
    .png()
    .toBuffer();

  // Create Master Opaque Canvas on --ink-0 (1287x1287)
  const masterInk0 = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: ink0R, g: ink0G, b: ink0B, alpha: 1 },
    },
  })
    .composite([{ input: croppedInk0Png, left: offsetX, top: offsetY }])
    .png()
    .toBuffer();

  console.log('Master square canvases prepared (1287x1287, with 8% padding).');

  // 3. Export Brand Marks (public/brand/): 1024, 512, 64 in PNG and WebP
  const sizes = [1024, 512, 64];
  for (const s of sizes) {
    // Transparent mark
    await sharp(masterTransparent)
      .resize(s, s)
      .png({ quality: 95 })
      .toFile(path.join(brandDir, s === 512 ? 'kavach-mark.png' : `kavach-mark-${s}.png`));

    await sharp(masterTransparent)
      .resize(s, s)
      .webp({ quality: 95 })
      .toFile(path.join(brandDir, s === 512 ? 'kavach-mark.webp' : `kavach-mark-${s}.webp`));

    // Opaque on ink-0 mark
    await sharp(masterInk0)
      .resize(s, s)
      .png({ quality: 95 })
      .toFile(path.join(brandDir, `kavach-mark-opaque-${s}.png`));

    await sharp(masterInk0)
      .resize(s, s)
      .webp({ quality: 95 })
      .toFile(path.join(brandDir, `kavach-mark-opaque-${s}.webp`));

    console.log(`Generated public/brand/kavach-mark at ${s}px (PNG & WebP, transparent & opaque).`);
  }

  // Also write 1024 as kavach-mark-1024.png and 64 as kavach-mark-64.png in brandDir
  // 4. Favicon set into public/
  // favicon-32.png
  const fav32Buffer = await sharp(masterTransparent).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(publicDir, 'favicon-32.png'), fav32Buffer);

  // favicon-16 and favicon-48 for ICO
  const fav16Buffer = await sharp(masterTransparent).resize(16, 16).png().toBuffer();
  const fav48Buffer = await sharp(masterTransparent).resize(48, 48).png().toBuffer();

  const icoBuffer = createIco([
    { width: 16, height: 16, buffer: fav16Buffer },
    { width: 32, height: 32, buffer: fav32Buffer },
    { width: 48, height: 48, buffer: fav48Buffer },
  ]);
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  console.log('Generated public/favicon.ico (16, 32, 48) and public/favicon-32.png.');

  // apple-touch-icon.png (180x180, opaque --ink-0 background, mark at 70% = 126px)
  const mark126 = await sharp(masterTransparent).resize(126, 126).png().toBuffer();
  await sharp({
    create: {
      width: 180,
      height: 180,
      channels: 4,
      background: { r: ink0R, g: ink0G, b: ink0B, alpha: 1 },
    },
  })
    .composite([{ input: mark126, left: 27, top: 27 }])
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Generated public/apple-touch-icon.png (180x180).');

  // icon-192.png (192x192)
  await sharp(masterTransparent)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192.png'));

  // icon-512.png (512x512)
  await sharp(masterTransparent)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512.png'));

  // icon-maskable-512.png (512x512, opaque ink-0, mark in 80% safe zone = 410px centered)
  const mark410 = await sharp(masterTransparent).resize(410, 410).png().toBuffer();
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: ink0R, g: ink0G, b: ink0B, alpha: 1 },
    },
  })
    .composite([{ input: mark410, left: 51, top: 51 }])
    .png()
    .toFile(path.join(publicDir, 'icon-maskable-512.png'));
  console.log('Generated public/icon-192.png, icon-512.png, icon-maskable-512.png.');

  // site.webmanifest
  const webmanifest = {
    name: 'Kavach AI Remastered',
    short_name: 'Kavach',
    description: 'On-Device Cyber Safety & Scam Defense Instrument',
    start_url: '/',
    display: 'standalone',
    background_color: '#07090C',
    theme_color: '#07090C',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
  fs.writeFileSync(
    path.join(publicDir, 'site.webmanifest'),
    JSON.stringify(webmanifest, null, 2)
  );
  console.log('Generated public/site.webmanifest.');

  // og-image.png (1200x630, #07090C background, mark + "Kavach AI" + tagline)
  // Let's create an SVG card and render to 1200x630
  const markOgBuffer = await sharp(masterTransparent).resize(360, 360).png().toBuffer();
  const markOgBase64 = markOgBuffer.toString('base64');

  const ogSvg = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#07090C"/>
    <!-- Subtle hairline grid border -->
    <rect x="24" y="24" width="1152" height="582" rx="10" fill="none" stroke="#1C2530" stroke-width="2"/>
    <!-- Logo Mark -->
    <image href="data:image/png;base64,${markOgBase64}" x="100" y="135" width="360" height="360"/>
    <!-- Live Brand Text -->
    <text x="520" y="260" font-family="'IBM Plex Sans', sans-serif" font-size="76" font-weight="600" fill="#E8EDF2" letter-spacing="-0.02em">Kavach AI</text>
    <text x="520" y="325" font-family="'IBM Plex Mono', monospace" font-size="22" font-weight="500" fill="#50D8DF" letter-spacing="0.08em">REMASTERED // ON-DEVICE INSTRUMENT</text>
    <text x="520" y="385" font-family="'IBM Plex Sans', sans-serif" font-size="24" font-weight="400" fill="#9AA6B2">Calm armor against social engineering</text>
    <text x="520" y="420" font-family="'IBM Plex Sans', sans-serif" font-size="24" font-weight="400" fill="#9AA6B2">and deceptive cyber threats.</text>
  </svg>`;

  await sharp(Buffer.from(ogSvg))
    .png()
    .toFile(path.join(publicDir, 'og-image.png'));
  console.log('Generated public/og-image.png (1200x630).');

  // 5. Output check images for B6 (16, 32, 48px) into docs/design/
  await sharp(masterTransparent).resize(16, 16).png().toFile(path.join(docsDesignDir, 'logo-16.png'));
  await sharp(masterTransparent).resize(32, 32).png().toFile(path.join(docsDesignDir, 'logo-32.png'));
  await sharp(masterTransparent).resize(48, 48).png().toFile(path.join(docsDesignDir, 'logo-48.png'));

  // Also render them scaled up 8x for human inspection comparison
  await sharp(masterTransparent).resize(16, 16, { kernel: 'nearest' }).resize(128, 128, { kernel: 'nearest' }).png().toFile(path.join(docsDesignDir, 'logo-16-zoomed.png'));
  await sharp(masterTransparent).resize(32, 32, { kernel: 'nearest' }).resize(128, 128, { kernel: 'nearest' }).png().toFile(path.join(docsDesignDir, 'logo-32-zoomed.png'));
  await sharp(masterTransparent).resize(48, 48, { kernel: 'nearest' }).resize(144, 144, { kernel: 'nearest' }).png().toFile(path.join(docsDesignDir, 'logo-48-zoomed.png'));

  console.log('Generated inspection icons in docs/design/ (16, 32, 48px + zoomed).');

  // Clean up any old unused placeholder icons in public
  const oldFiles = ['placeholder.svg', 'favicon.svg'];
  for (const f of oldFiles) {
    const p = path.join(publicDir, f);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      console.log(`Cleaned legacy file: public/${f}`);
    }
  }

  console.log('=== BRAND ASSET GENERATION COMPLETE ===');
}

run().catch((err) => {
  console.error('Brand asset generation failed:', err);
  process.exit(1);
});
