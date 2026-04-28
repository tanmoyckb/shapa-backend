const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// ─── helpers ────────────────────────────────────────────────────────────────

const PROMO_CODES = {
  SHAPA10: 0.10,
  WELCOME: 0.15,
  SALE20:  0.20,
};

const calcTotals = (items, promoCode) => {
  const subtotal     = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount     = PROMO_CODES[promoCode?.toUpperCase()] || 0;
  const discounted   = subtotal * (1 - discount);
  const shippingCost = discounted >= 150 ? 0 : 12;
  const tax          = discounted * 0.08;
  const total        = discounted + shippingCost + tax;
  return { subtotal, shippingCost, tax, total, discount: subtotal * discount };
};

// ── POST /api/orders ───────────────────────────────────────────────────────
// Works for both guests and logged-in users
router.post('/', async (req, res, next) => {
  try {
    const { items, shipping, paymentMethod, promoCode } = req.body;

    if (!items?.length) return res.status(400).json({ message: 'Cart is empty' });

    // Validate products exist and enrich items
    const enriched = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.product || item.id);
        if (!product) throw Object.assign(new Error(`Product not found: ${item.id}`), { status: 404 });
        return {
          product: product._id,
          name:    product.name,
          emoji:   product.emoji,
          color:   product.color,
          price:   product.price,
          size:    item.size,
          qty:     item.qty,
        };
      })
    );

    const totals = calcTotals(enriched, promoCode);

    // Attach user if token was sent (optional auth)
    let userId = null;
    try {
      const jwt  = require('jsonwebtoken');
      const auth = req.headers.authorization;
      if (auth?.startsWith('Bearer ')) {
        const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
        userId = decoded.id;
      }
    } catch { /* guest order — ignore */ }

    const order = await Order.create({
      user: userId,
      items: enriched,
      shipping,
      paymentMethod,
      promoCode: promoCode || null,
      ...totals,
    });

    res.status(201).json(order);
  } catch (err) { next(err); }
});

// ── GET /api/orders/my  (logged-in user's orders) ─────────────────────────
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { next(err); }
});

// ── GET /api/orders/:id  (owner or admin) ─────────────────────────────────
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'name emoji');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isOwner = order.user?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorised' });
    }
    res.json(order);
  } catch (err) { next(err); }
});

// ── GET /api/orders  (admin — all orders, with pagination) ────────────────
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Order.countDocuments(filter),
    ]);

    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// ── PUT /api/orders/:id/status  (admin) ───────────────────────────────────
router.put('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
});

// ── POST /api/orders/validate-promo ───────────────────────────────────────
router.post('/validate-promo', (req, res) => {
  const { code } = req.body;
  const discount = PROMO_CODES[code?.toUpperCase()];
  if (!discount) return res.status(400).json({ message: 'Invalid promo code' });
  res.json({ code: code.toUpperCase(), discount, message: `${Math.round(discount * 100)}% off applied ✓` });
});

module.exports = router;
