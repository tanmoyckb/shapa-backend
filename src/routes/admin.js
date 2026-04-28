const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Product = require('../models/Product');
const User    = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// All routes here require admin
router.use(protect, adminOnly);

// ── GET /api/admin/stats ───────────────────────────────────────────────────
router.get('/stats', async (req, res, next) => {
  try {
    const [totalOrders, totalUsers, revenueAgg, productCount] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Product.countDocuments({ isActive: true }),
    ]);

    const revenue = revenueAgg[0]?.total || 0;
    const avgOrderValue = totalOrders ? revenue / totalOrders : 0;

    // Status breakdown
    const statusAgg = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = Object.fromEntries(statusAgg.map(s => [s._id, s.count]));

    res.json({
      totalRevenue:    revenue,
      totalOrders,
      totalCustomers:  totalUsers,
      totalProducts:   productCount,
      avgOrderValue,
      byStatus,
    });
  } catch (err) { next(err); }
});

// ── GET /api/admin/top-products ───────────────────────────────────────────
router.get('/top-products', async (req, res, next) => {
  try {
    const agg = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id:     '$items.product',
          name:    { $first: '$items.name' },
          emoji:   { $first: '$items.emoji' },
          unitsSold: { $sum: '$items.qty' },
          revenue:   { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]);
    res.json(agg);
  } catch (err) { next(err); }
});

// ── GET /api/admin/customers ───────────────────────────────────────────────
router.get('/customers', async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find({ role: 'user' }).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      User.countDocuments({ role: 'user' }),
    ]);

    // Enrich with order counts
    const enriched = await Promise.all(
      users.map(async (u) => {
        const [orderCount, spentAgg] = await Promise.all([
          Order.countDocuments({ user: u._id }),
          Order.aggregate([
            { $match: { user: u._id, status: { $ne: 'Cancelled' } } },
            { $group: { _id: null, total: { $sum: '$total' } } },
          ]),
        ]);
        return { ...u.toJSON(), orderCount, totalSpent: spentAgg[0]?.total || 0 };
      })
    );

    res.json({ customers: enriched, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

module.exports = router;
