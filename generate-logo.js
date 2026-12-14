const sharp = require('sharp');
const fs = require('fs');

const svgBuffer = Buffer.from(`
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="512" height="512" rx="110" ry="110" fill="#111827" />
  <circle cx="256" cy="256" r="110" fill="none" stroke="#f3f4f6" stroke-width="36" />
</svg>
`);

sharp(svgBuffer)
  .png()
  .toFile('./public/manageme-logo.png')
  .then(() => {
    console.log("Logo successfully generated at public/manageme-logo.png");
  })
  .catch(err => {
    console.error("Error generating logo:", err);
  });
