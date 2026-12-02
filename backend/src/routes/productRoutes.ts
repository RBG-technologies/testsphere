import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { db } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';

export const productRouter = Router();
export const categoryRouter = Router();

interface ProductRow {
  id: number;
  sku: string;
  name: string;
  slug: string;
  description: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  brand: string;
  price: number;
  stock: number;
  rating: number;
  review_count: number;
  popularity: number;
  image_url: string;
  is_active: number;
}

const CATEGORY_COLORS: Record<string, { bg: string; fg: string; badge: string }> = {
  electronics: { bg: '#eff6ff', fg: '#1d4ed8', badge: 'TECH' },
  apparel: { bg: '#f5f3ff', fg: '#6d28d9', badge: 'GEAR' },
  'home-office': { bg: '#ecfdf5', fg: '#047857', badge: 'HOME' },
  accessories: { bg: '#fff7ed', fg: '#c2410c', badge: 'ACC' },
  'fitness-outdoors': { bg: '#fef2f2', fg: '#b91c1c', badge: 'FIT' },
};

// Crisp deterministic SVG product asset endpoint (zero external CDN flakiness)
productRouter.get('/svg/:filename', async (req, res) => {
  const filename = req.params.filename;
  if (!filename.endsWith('.svg')) {
    res.status(404).send('Not found');
    return;
  }
  const sku = filename.replace(/\.svg$/, '');
  const product = await db.get<{ name: string; brand: string; sku: string; category_slug: string }>(
    `SELECT p.name, p.brand, p.sku, c.slug as category_slug
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.sku = $1`,
    [sku]
  );

  const palette = CATEGORY_COLORS[product?.category_slug || 'electronics'] || CATEGORY_COLORS.electronics;
  const title = (product?.name || sku).replace(/[<>&"]/g, '');
  const brand = (product?.brand || 'TestSphere').replace(/[<>&"]/g, '');
  const shortTitle = title.length > 24 ? `${title.slice(0, 22)}...` : title;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bg}" />
      <stop offset="100%" stop-color="#ffffff" />
    </linearGradient>
  </defs>
  <rect width="480" height="360" rx="18" fill="url(#g)" />
  <circle cx="240" cy="148" r="68" fill="${palette.fg}" fill-opacity="0.12" />
  <rect x="196" y="104" width="88" height="88" rx="20" fill="${palette.fg}" fill-opacity="0.9" />
  <text x="240" y="156" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#ffffff" text-anchor="middle">${palette.badge}</text>
  <text x="240" y="252" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="#0f172a" text-anchor="middle">${shortTitle}</text>
  <text x="240" y="278" font-family="system-ui, -apple-system, sans-serif" font-size="13" fill="#475569" text-anchor="middle">${brand} • ${sku}</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(svg);
});

categoryRouter.get('/', async (_req, res) => {
  try {
    const rows = await db.query<{
      id: number;
      name: string;
      slug: string;
      description: string;
      product_count: number;
    }>(
      `SELECT c.id, c.name, c.slug, c.description, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       GROUP BY c.id, c.name, c.slug, c.description
       ORDER BY c.id ASC`
    );

    const countAsString = await isBugActive('api_categories_count_string');

    res.json({
      categories: rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        productCount: countAsString ? String(r.product_count) : Number(r.product_count),
      })),
    });
  } catch (err) {
    console.error('[Categories List]', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

productRouter.get('/suggestions', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) {
      res.json({ suggestions: [] });
      return;
    }
    const rows = await db.query<{ id: number; name: string; brand: string; price: number }>(
      `SELECT id, name, brand, price FROM products
       WHERE is_active = 1 AND (LOWER(name) LIKE $1 OR LOWER(brand) LIKE $1 OR LOWER(sku) LIKE $1)
       ORDER BY popularity DESC LIMIT 6`,
      [`%${q}%`]
    );
    res.json({
      suggestions: rows.map((r) => ({
        id: r.id,
        name: r.name,
        brand: r.brand,
        price: Number(r.price),
      })),
    });
  } catch (err) {
    console.error('[Product Suggestions]', err);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
});

productRouter.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const category = String(req.query.category || '').trim();
    const brand = String(req.query.brand || '').trim();
    const minPrice = req.query.minPrice !== undefined && req.query.minPrice !== '' ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice !== undefined && req.query.maxPrice !== '' ? Number(req.query.maxPrice) : null;
    const sort = String(req.query.sort || 'popularity');
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));

    const where: string[] = ['p.is_active = 1'];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      const idx = params.length;
      where.push(`(LOWER(p.name) LIKE $${idx} OR LOWER(p.description) LIKE $${idx} OR LOWER(p.brand) LIKE $${idx} OR LOWER(p.sku) LIKE $${idx})`);
    }
    if (category && category !== 'all') {
      params.push(category.toLowerCase());
      where.push(`LOWER(c.slug) = $${params.length}`);
    }
    if (brand && brand !== 'all') {
      params.push(brand.toLowerCase());
      where.push(`LOWER(p.brand) = $${params.length}`);
    }
    if (minPrice !== null && !Number.isNaN(minPrice)) {
      params.push(minPrice);
      where.push(`p.price >= $${params.length}`);
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      params.push(maxPrice);
      where.push(`p.price <= $${params.length}`);
    }

    const reverseSort = await isBugActive('ui_sort_price_reversed');
    let orderBy = 'p.popularity DESC, p.id ASC';
    if (sort === 'price_asc') {
      orderBy = reverseSort ? 'p.price DESC, p.id ASC' : 'p.price ASC, p.id ASC';
    } else if (sort === 'price_desc') {
      orderBy = 'p.price DESC, p.id ASC';
    } else if (sort === 'rating') {
      orderBy = 'p.rating DESC, p.id ASC';
    } else if (sort === 'newest') {
      orderBy = 'p.id DESC';
    }

    const whereSql = where.join(' AND ');
    const countRow = await db.get<{ cnt: number }>(
      `SELECT COUNT(*) as cnt FROM products p JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`,
      params
    );
    const total = Number(countRow?.cnt || 0);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;

    const listParams = [...params, limit, offset];
    const rows = await db.query<ProductRow>(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    const brokenImgBug = await isBugActive('ui_broken_product_image');
    const items = rows.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      description: p.description,
      categoryId: p.category_id,
      categoryName: p.category_name,
      categorySlug: p.category_slug,
      brand: p.brand,
      price: Number(p.price),
      stock: Number(p.stock),
      rating: Number(p.rating),
      reviewCount: Number(p.review_count),
      popularity: Number(p.popularity),
      imageUrl: brokenImgBug && p.sku === 'TS-ELEC-003' ? '/api/assets/products/missing-broken.png' : p.image_url,
    }));

    const brandsRows = await db.query<{ brand: string }>(
      'SELECT DISTINCT brand FROM products WHERE is_active = 1 ORDER BY brand ASC'
    );

    const wrongSearchStatus = await isBugActive('api_search_wrong_status');
    const statusCode = search && items.length === 0 && wrongSearchStatus ? 201 : 200;

    res.status(statusCode).json({
      items,
      brands: brandsRows.map((b) => b.brand),
      pagination: { page, limit, total, totalPages },
    });
  } catch (err) {
    console.error('[Products List]', err);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

productRouter.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid product ID' });
      return;
    }

    const p = await db.get<ProductRow>(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = $1 AND p.is_active = 1`,
      [id]
    );

    if (!p) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const reviews = await db.query<{
      id: number;
      author_name: string;
      rating: number;
      comment: string;
      created_at: string;
    }>('SELECT id, author_name, rating, comment, created_at FROM reviews WHERE product_id = $1 ORDER BY id DESC', [id]);

    const brokenImgBug = await isBugActive('ui_broken_product_image');
    const priceStringBug = await isBugActive('api_product_price_string');

    res.json({
      product: {
        id: p.id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        description: p.description,
        categoryId: p.category_id,
        categoryName: p.category_name,
        categorySlug: p.category_slug,
        brand: p.brand,
        price: priceStringBug ? Number(p.price).toFixed(2) : Number(p.price),
        stock: Number(p.stock),
        rating: Number(p.rating),
        reviewCount: Number(p.review_count),
        popularity: Number(p.popularity),
        imageUrl: brokenImgBug && p.sku === 'TS-ELEC-003' ? '/api/assets/products/missing-broken.png' : p.image_url,
      },
      reviews: reviews.map((r) => ({
        id: r.id,
        authorName: r.author_name,
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    console.error('[Product Detail]', err);
    res.status(500).json({ error: 'Failed to load product details' });
  }
});

productRouter.post('/:id/reviews', authenticate, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const { rating, comment } = req.body || {};
    const ratingNum = Number(rating);

    if (!ratingNum || ratingNum < 1 || ratingNum > 5 || !Number.isInteger(ratingNum)) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
      return;
    }
    if (!comment || typeof comment !== 'string' || !comment.trim()) {
      res.status(400).json({ error: 'Review comment is required' });
      return;
    }

    const product = await db.get<{ id: number }>('SELECT id FROM products WHERE id = $1 AND is_active = 1', [productId]);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const resInsert = await db.run(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
      [productId, req.user!.id, req.user!.fullName, ratingNum, comment.trim()]
    );

    const stats = await db.get<{ avg_rating: number; cnt: number }>(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as cnt FROM reviews WHERE product_id = $1`,
      [productId]
    );
    await db.run(`UPDATE products SET rating = $1, review_count = $2 WHERE id = $3`, [
      Number(Number(stats?.avg_rating || ratingNum).toFixed(1)),
      Number(stats?.cnt || 1),
      productId,
    ]);

    res.status(201).json({
      review: {
        id: resInsert.lastInsertRowid,
        authorName: req.user!.fullName,
        rating: ratingNum,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('[Product Review]', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});
