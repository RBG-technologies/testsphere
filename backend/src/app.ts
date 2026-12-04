import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { getActiveRuntimeFlags } from './bugs/bugService.js';
import { config } from './config/env.js';
import { db } from './db/database.js';
import { seedDatabase } from './db/seedService.js';
import { buildOpenApiSpec } from './docs/openapi.js';
import { adminRouter } from './routes/adminRoutes.js';
import assetRoutes from './routes/assetRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { cartRouter, couponRouter } from './routes/cartRoutes.js';
import { dashboardRouter } from './routes/dashboardRoutes.js';
import defectRoutes from './routes/defectRoutes.js';
import instructorRoutes from './routes/instructorRoutes.js';
import { orderRouter } from './routes/orderRoutes.js';
import { playgroundRouter } from './routes/playgroundRoutes.js';
import { categoryRouter, productRouter } from './routes/productRoutes.js';
import { profileRouter } from './routes/profileRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  if (config.debugLogging) {
    app.use((req, _res, next) => {
      console.log(`[${config.appEnv} DEBUG] ${req.method} ${req.originalUrl}`);
      next();
    });
  }

  // Ensure DB initialized and seeded on first request (helpful for serverless cold starts)
  let bootPromise: Promise<void> | null = null;
  app.use(async (_req, _res, next) => {
    try {
      if (!bootPromise) {
        bootPromise = seedDatabase(false).then(() => undefined);
      }
      await bootPromise;
      next();
    } catch (err) {
      bootPromise = null;
      next(err);
    }
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      environment: config.appEnv,
      dbEngine: db.engine,
      meta: config.meta,
      timestamp: new Date().toISOString(),
    });
  });

  // Opaque runtime behavior flags for UI alignment with active environment bugs (no bug spoilers exposed)
  app.get('/api/app-config', async (_req, res) => {
    const flags = await getActiveRuntimeFlags();
    res.status(200).json({
      environment: config.meta,
      flags,
    });
  });

  // Swagger / OpenAPI Docs
  const openApiSpec = buildOpenApiSpec();
  app.get('/api/openapi.json', (_req, res) => res.json(openApiSpec));
  if (process.env.VERCEL) {
    app.get('/api/docs', (_req, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>RBG technologies API Docs (${config.appEnv})</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({ url: '/api/openapi.json', dom_id: '#swagger-ui' });
  </script>
</body>
</html>`);
    });
  } else {
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  }

  // Core API Modules
  app.use('/api/assets', assetRoutes);
  app.use('/api/auth', authRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/categories', categoryRouter);
  app.use('/api/products', productRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api/coupons', couponRouter);
  app.use('/api/orders', orderRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/defects', defectRoutes);
  app.use('/api/instructor', instructorRoutes);
  app.use('/api/playground', playgroundRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
