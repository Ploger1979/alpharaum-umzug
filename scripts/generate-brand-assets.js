const fs = require('fs');
const sharp = require('sharp');

async function buildAllAssets() {
  const baseImg = sharp('public/brand/alpharaum-logo-new-preview.png');

  // 1. High-res Light Logo (trimmed to exact non-empty bounds)
  await baseImg.clone().trim().png().toFile('public/brand/alpharaum-logo-light.png');
  console.log('1. Generated public/brand/alpharaum-logo-light.png');

  // 2. High-res Dark Logo
  // In dark mode: brighten the emerald green parts so they have high contrast on dark navy (#0B1522)
  const { data, info } = await baseImg.clone().trim().raw().toBuffer({ resolveWithObject: true });
  const darkData = Buffer.from(data);

  for (let i = 0; i < darkData.length; i += 4) {
    const a = darkData[i + 3];
    if (a > 10) {
      let r = darkData[i];
      let g = darkData[i + 1];
      let b = darkData[i + 2];

      // Check if it's green (g > r + 10 && g > b)
      if (g > r + 5 && g > b) {
        // Boost green luminosity and vibrance for dark mode
        darkData[i] = Math.min(255, Math.round(r * 1.5 + 40));
        darkData[i + 1] = Math.min(255, Math.round(g * 1.7 + 60));
        darkData[i + 2] = Math.min(255, Math.round(b * 1.6 + 50));
      } else {
        // Gold: slightly enhance brightness for crispness on dark
        darkData[i] = Math.min(255, Math.round(r * 1.1 + 10));
        darkData[i + 1] = Math.min(255, Math.round(g * 1.1 + 10));
        darkData[i + 2] = Math.min(255, Math.round(b * 1.1 + 5));
      }
    }
  }

  await sharp(darkData, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toFile('public/brand/alpharaum-logo-dark.png');
  console.log('2. Generated public/brand/alpharaum-logo-dark.png');

  // 3. Emblem Light & Dark
  const emblem = sharp('public/brand/alpharaum-emblem-new-preview.png').trim();
  await emblem.clone().png().toFile('public/brand/alpharaum-emblem-light.png');
  console.log('3. Generated public/brand/alpharaum-emblem-light.png');

  const { data: eData, info: eInfo } = await emblem.clone().raw().toBuffer({ resolveWithObject: true });
  const darkEmblemData = Buffer.from(eData);
  for (let i = 0; i < darkEmblemData.length; i += 4) {
    if (darkEmblemData[i + 3] > 10) {
      let r = darkEmblemData[i];
      let g = darkEmblemData[i + 1];
      let b = darkEmblemData[i + 2];
      if (g > r + 5 && g > b) {
        darkEmblemData[i] = Math.min(255, Math.round(r * 1.4 + 30));
        darkEmblemData[i + 1] = Math.min(255, Math.round(g * 1.6 + 45));
        darkEmblemData[i + 2] = Math.min(255, Math.round(b * 1.5 + 40));
      } else {
        darkEmblemData[i] = Math.min(255, Math.round(r * 1.1 + 10));
        darkEmblemData[i + 1] = Math.min(255, Math.round(g * 1.1 + 10));
        darkEmblemData[i + 2] = Math.min(255, Math.round(b * 1.1 + 5));
      }
    }
  }
  await sharp(darkEmblemData, { raw: { width: eInfo.width, height: eInfo.height, channels: 4 } })
    .png()
    .toFile('public/brand/alpharaum-emblem-dark.png');
  console.log('4. Generated public/brand/alpharaum-emblem-dark.png');

  // 4. Square App Icon for PWA & Favicon (512x512 with luxury styling)
  const emblemResized = await sharp('public/brand/alpharaum-emblem-light.png')
    .resize(360, 360, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const appIconSvg = Buffer.from(`
    <svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0F281E"/>
          <stop offset="100%" stop-color="#081711"/>
        </linearGradient>
        <linearGradient id="goldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F5D77F"/>
          <stop offset="50%" stop-color="#D4AF37"/>
          <stop offset="100%" stop-color="#AA7C11"/>
        </linearGradient>
      </defs>
      <rect x="16" y="16" width="480" height="480" rx="108" fill="url(#bgGrad)" stroke="url(#goldBorder)" stroke-width="6"/>
    </svg>
  `);

  const appIconComposite = await sharp(appIconSvg)
    .composite([{ input: emblemResized, gravity: 'center' }])
    .png()
    .toBuffer();

  await sharp(appIconComposite).toFile('public/brand/alpharaum-icon.png');
  await sharp(appIconComposite).resize(512, 512).toFile('public/icon-512.png');
  await sharp(appIconComposite).resize(192, 192).toFile('public/icon-192.png');
  await sharp(appIconComposite).resize(64, 64).toFile('public/favicon.ico');
  await sharp(appIconComposite).resize(512, 512).toFile('src/app/icon.png');
  console.log('5. Generated App Icons & Favicon: icon-512.png, icon-192.png, alpharaum-icon.png');

  // Also fullWeb version
  await sharp('public/brand/alpharaum-logo-light.png').toFile('public/brand/alpharaum-logo-full-web.png');

  // Clean temporary preview files
  if (fs.existsSync('public/brand/alpharaum-logo-new-preview.png')) {
    fs.unlinkSync('public/brand/alpharaum-logo-new-preview.png');
  }
  if (fs.existsSync('public/brand/alpharaum-emblem-new-preview.png')) {
    fs.unlinkSync('public/brand/alpharaum-emblem-new-preview.png');
  }
  console.log('All brand assets built successfully!');
}

buildAllAssets().catch(console.error);

