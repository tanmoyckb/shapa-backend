/**
 * Seed script — run once:  node src/seed.js
 * Clears existing products + admin, then re-inserts fresh data.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product  = require('./models/Product');
const User     = require('./models/User');

const products = [
  {
    name: 'Linen Drift Shirt', category: 'Women', price: 89, oldPrice: 120,
    emoji: '👚', color: '#e8d5c4', rating: 4.8, reviews: 124, badge: 'New',
    desc: 'Effortlessly relaxed linen shirt with a breezy silhouette. Perfect for warm days and casual evenings.',
    features: ['100% Belgian linen', 'Relaxed fit', 'Mother-of-pearl buttons', 'Available in 4 colorways'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'], stock: 42,
  },
  {
    name: 'Heritage Wool Coat', category: 'Women', price: 340,
    emoji: '🧥', color: '#c4b5a0', rating: 4.9, reviews: 89,
    desc: 'A timeless structured coat crafted from premium merino wool. An investment piece for every wardrobe.',
    features: ['80% merino wool, 20% cashmere', 'Full silk lining', 'Hand-stitched lapels', 'Dry clean only'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], stock: 18,
  },
  {
    name: 'Silk Drape Blouse', category: 'Women', price: 145, oldPrice: 190,
    emoji: '👕', color: '#d4e4d0', rating: 4.7, reviews: 56, badge: 'Sale',
    desc: 'Fluid silk blouse with an elegant drape. Moves beautifully and transitions from day to evening effortlessly.',
    features: ['100% mulberry silk', 'V-neckline with wrap detail', 'Hand wash cold', 'Made in Italy'],
    sizes: ['XS', 'S', 'M', 'L'], stock: 30,
  },
  {
    name: 'Slim Chino Trousers', category: 'Men', price: 110,
    emoji: '👖', color: '#c9b99a', rating: 4.6, reviews: 203, badge: 'New',
    desc: 'Tailored chinos with a modern slim fit. Versatile enough for office or weekend wear.',
    features: ['98% cotton, 2% elastane', 'Slim fit through hip and thigh', 'Two side pockets, two back pockets', 'Machine washable'],
    sizes: ['28', '30', '32', '34', '36', '38'], stock: 65,
  },
  {
    name: 'Oxford Button-Down', category: 'Men', price: 95,
    emoji: '👔', color: '#b8cce4', rating: 4.8, reviews: 178,
    desc: 'The quintessential Oxford shirt, refined with a modern cut and premium cotton weave.',
    features: ['100% Oxford cotton', 'Classic fit', 'Button-down collar', 'Pre-washed for softness'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 55,
  },
  {
    name: 'Cashmere Crewneck', category: 'Men', price: 220, oldPrice: 290,
    emoji: '🧶', color: '#ddd0c0', rating: 4.9, reviews: 92, badge: 'Sale',
    desc: 'Impossibly soft cashmere sweater with a clean, minimal aesthetic. A luxury essential.',
    features: ['100% Grade A cashmere', 'Ribbed cuffs and hem', 'Dry clean recommended', 'Available in 6 neutral tones'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 22,
  },
  {
    name: 'Structured Tote', category: 'Accessories', price: 175,
    emoji: '👜', color: '#c4a882', rating: 4.7, reviews: 67, badge: 'New',
    desc: 'Architectural tote bag in full-grain leather. Roomy enough for daily essentials with a refined finish.',
    features: ['Full-grain Italian leather', 'Magnetic snap closure', 'Interior zip pocket + phone slot', 'Removable crossbody strap'],
    sizes: ['One Size'], stock: 14,
  },
  {
    name: 'Linen Wide-Leg Pants', category: 'Women', price: 75, oldPrice: 130,
    emoji: '🩳', color: '#d4c4a0', rating: 4.5, reviews: 112, badge: 'Sale',
    desc: 'Relaxed wide-leg trousers in breathable linen. A summer staple that pairs with everything.',
    features: ['100% linen', 'High waist, wide leg', 'Elastic back waistband', 'Machine washable'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'], stock: 38,
  },
];

const run = async () => {
  await connectDB();

  console.log('🗑   Clearing existing data...');
  await Promise.all([
    Product.deleteMany({}),
    User.deleteMany({ role: 'admin' }),
  ]);

  console.log('🌱  Inserting products...');
  await Product.insertMany(products);

  console.log('👤  Creating admin user...');
  await User.create({
    firstName: 'Admin',
    lastName:  'Shapa',
    email:     'admin@shapa.com',
    password:  process.env.ADMIN_PASSWORD || 'shapa2025',
    role:      'admin',
    username:  process.env.ADMIN_USERNAME || 'admin',
  });

  console.log('✅  Seed complete!');
  console.log(`    ${products.length} products inserted`);
  console.log(`    Admin login: username="${process.env.ADMIN_USERNAME || 'admin'}" / password="${process.env.ADMIN_PASSWORD || 'shapa2025'}"`);
  process.exit(0);
};

run().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
