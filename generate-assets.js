const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generateAssets() {
  const publicDir = path.join(__dirname, 'public');

  // 1. ManageMe Brand Logo SVG (Refined Dark Slate background & Off-White ring)
  const logoSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="512" height="512" rx="110" ry="110" fill="#111827" />
  <circle cx="256" cy="256" r="110" fill="none" stroke="#f3f4f6" stroke-width="36" />
</svg>
`;

  // Write SVG logo
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), logoSvg.trim());

  const logoBuffer = Buffer.from(logoSvg);

  // Generate PNG sizes
  const sizes = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'favicon-48x48.png', size: 48 }, // Google Search Preferred
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
    { name: 'manageme-logo.png', size: 512 }
  ];

  for (const item of sizes) {
    await sharp(logoBuffer)
      .resize(item.size, item.size)
      .png()
      .toFile(path.join(publicDir, item.name));
    console.log(`Generated ${item.name}`);
  }

  // Generate favicon.ico (32x32 PNG format is widely supported and standard)
  await sharp(logoBuffer)
    .resize(32, 32)
    .toFile(path.join(publicDir, 'favicon.ico'));
  console.log('Generated favicon.ico');

  // Generate OpenGraph Social Banner (1200x630)
  const ogSvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#818cf8" />
      <stop offset="100%" stop-color="#c084fc" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="40" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg)" />

  <!-- Ambient Glow Circles -->
  <circle cx="200" cy="150" r="180" fill="#38bdf8" opacity="0.12" filter="url(#glow)" />
  <circle cx="1000" cy="480" r="220" fill="#818cf8" opacity="0.12" filter="url(#glow)" />

  <!-- Grid overlay -->
  <g stroke="rgba(255,255,255,0.03)" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105" />
    <line x1="0" y1="210" x2="1200" y2="210" />
    <line x1="0" y1="315" x2="1200" y2="315" />
    <line x1="0" y1="420" x2="1200" y2="420" />
    <line x1="0" y1="525" x2="1200" y2="525" />
    <line x1="200" y1="0" x2="200" y2="630" />
    <line x1="400" y1="0" x2="400" y2="630" />
    <line x1="600" y1="0" x2="600" y2="630" />
    <line x1="800" y1="0" x2="800" y2="630" />
    <line x1="1000" y1="0" x2="1000" y2="630" />
  </g>

  <!-- Logo Mark -->
  <g transform="translate(100, 195)">
    <rect width="240" height="240" rx="52" fill="#111827" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
    <circle cx="120" cy="120" r="56" fill="none" stroke="#f3f4f6" stroke-width="18" />
  </g>

  <!-- Typography -->
  <!-- Tagline Pill -->
  <g transform="translate(380, 195)">
    <rect width="280" height="36" rx="18" fill="rgba(56, 189, 248, 0.1)" stroke="rgba(56, 189, 248, 0.3)" stroke-width="1" />
    <text x="140" y="23" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#38bdf8" text-anchor="middle">PERSONAL MANAGEMENT SAAS</text>
  </g>

  <!-- Brand Title -->
  <text x="380" y="295" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="64" font-weight="800" fill="#ffffff" letter-spacing="-1.5">ManageMe</text>

  <!-- Subtitle -->
  <text x="380" y="355" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="24" font-weight="400" fill="#94a3b8">
    Job Application Tracker • Resume Manager • Document Vault
  </text>

  <!-- Bottom Badges -->
  <g transform="translate(380, 395)">
    <rect width="130" height="34" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    <text x="65" y="22" font-family="system-ui, sans-serif" font-size="13" font-weight="500" fill="#e2e8f0" text-anchor="middle">⚡ 100% Free</text>
  </g>
  <g transform="translate(525, 395)">
    <rect width="165" height="34" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    <text x="82" y="22" font-family="system-ui, sans-serif" font-size="13" font-weight="500" fill="#e2e8f0" text-anchor="middle">🔒 Encrypted Vault</text>
  </g>
  <g transform="translate(705, 395)">
    <rect width="165" height="34" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    <text x="82" y="22" font-family="system-ui, sans-serif" font-size="13" font-weight="500" fill="#e2e8f0" text-anchor="middle">🎯 Campus Tagging</text>
  </g>
</svg>
`;

  await sharp(Buffer.from(ogSvg))
    .png()
    .toFile(path.join(publicDir, 'og-image.png'));
  console.log('Generated og-image.png (1200x630)');

  // 2. Web App Manifest
  const manifest = {
    name: 'ManageMe — Personal Management Dashboard',
    short_name: 'ManageMe',
    description: 'Track job applications, link versioned resumes, manage projects, and store documents securely.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#0f172a',
    icons: [
      {
        src: '/favicon-48x48.png',
        sizes: '48x48',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/manageme-logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any'
      }
    ]
  };

  fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2));
  console.log('Generated site.webmanifest');
}

generateAssets().then(() => {
  console.log('All favicon, logo, and search preview assets successfully created!');
}).catch(console.error);
