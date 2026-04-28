const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['Women', 'Men', 'Accessories'] },
    price:    { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null },
    emoji:    { type: String },
    color:    { type: String },
    rating:   { type: Number, default: 0, min: 0, max: 5 },
    reviews:  { type: Number, default: 0 },
    badge:    { type: String, default: null },   // "New" | "Sale" | null
    desc:     { type: String },
    features: [{ type: String }],
    sizes:    [{ type: String }],
    stock:    { type: Number, default: 50, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text index for simple search
productSchema.index({ name: 'text', desc: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
