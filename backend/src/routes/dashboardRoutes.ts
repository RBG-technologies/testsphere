import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { db } from '../db/database.js';
import { optionalAuth } from '../middleware/auth.js';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', optionalAuth, async (_req, res) => {
  try {
    const prodCountRow = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM products WHERE is_active = 1');
    const orderCountRow = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM orders');
    const custCountRow = await db.get<{ cnt: number }>("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'");
    const revRow = await db.get<{ total: number }>(
      "SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != 'Cancelled'"
    );

    const recentOrders = await db.query<{
      id: number;
      order_number: string;
      customer_name: string;
      status: string;
      total_amount: number;
      created_at: string;
    }>(
      `SELECT id, order_number, customer_name, status, total_amount, created_at
       FROM orders ORDER BY id DESC LIMIT 6`
    );

    const statusRows = await db.query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) as count FROM orders GROUP BY status ORDER BY count DESC`
    );

    const categorySalesRows = await db.query<{ category: string; revenue: number; units: number }>(
      `SELECT c.name as category,
              COALESCE(SUM(oi.line_total), 0) as revenue,
              COALESCE(SUM(oi.quantity), 0) as units
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       GROUP BY c.id, c.name
       ORDER BY revenue DESC`
    );

    const totalOrders = Number(orderCountRow?.cnt || 0);
    const revenueBug = await isBugActive('ui_dashboard_revenue_count');
    const totalRevenue = revenueBug ? totalOrders : Number(Number(revRow?.total || 0).toFixed(2));

    const totalProducts = Number(prodCountRow?.cnt || 0);
    const totalCustomers = Number(custCountRow?.cnt || 0);
    res.json({
      kpis: {
        totalProducts,
        totalOrders,
        totalCustomers,
        totalRevenue,
      },
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue,
      recentOrders: recentOrders.map((o) => ({
        id: Number(o.id),
        orderNumber: o.order_number,
        customerName: o.customer_name,
        status: o.status,
        totalAmount: Number(o.total_amount),
        createdAt: o.created_at,
      })),
      orderStatusBreakdown: statusRows.map((s) => ({
        status: s.status,
        count: Number(s.count),
      })),
      salesSummary: categorySalesRows.map((r) => ({
        category: r.category,
        revenue: Number(Number(r.revenue).toFixed(2)),
        units: Number(r.units),
      })),
    });
  } catch (err) {
    console.error('[Dashboard Summary]', err);
    res.status(500).json({ error: 'Failed to load dashboard summary' });
  }
});
