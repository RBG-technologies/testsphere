import { Router } from 'express';

const router = Router();

const PALETTE: Record<string, { bg: string; accent: string; label: string }> = {
  ELEC: { bg: '#EEF2FF', accent: '#4F46E5', label: 'ELECTRONICS' },
  APPR: { bg: '#ECFDF5', accent: '#059669', label: 'APPAREL' },
  HOME: { bg: '#FFFBEB', accent: '#D97706', label: 'HOME & OFFICE' },
  ACCS: { bg: '#F0F9FF', accent: '#0284C7', label: 'ACCESSORIES' },
  FITN: { bg: '#FDF2F8', accent: '#DB2777', label: 'FITNESS' },
};

router.get('/products/:file', (req, res) => {
  const file = String(req.params.file || '');
  if (file === 'missing-broken.png' || !file.endsWith('.svg')) {
    res.status(404).send('Asset not found');
    return;
  }

  const sku = file.replace('.svg', '').toUpperCase();
  const catCode = sku.split('-')[1] || 'ELEC';
  const theme = PALETTE[catCode] || PALETTE.ELEC;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg}"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
  </defs>
  <rect width="480" height="360" rx="16" fill="url(#g)"/>
  <circle cx="240" cy="155" r="74" fill="${theme.accent}" fill-opacity="0.14"/>
  <rect x="190" y="105" width="100" height="100" rx="20" fill="${theme.accent}" fill-opacity="0.9"/>
  <path d="M216 155 L234 173 L266 137" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <text x="240" y="264" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="${theme.accent}">${theme.label}</text>
  <text x="240" y="294" text-anchor="middle" font-family="monospace" font-size="16" font-weight="600" fill="#334155">${sku}</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.status(200).send(svg);
});

export default router;

