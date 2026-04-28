const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name:     { type: String, required: true },
    emoji:    { type: String },
    color:    { type: String },
    price:    { type: Number, required: true },
    size:     { type: String },
    qty:      { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const shippingSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName:  String,
    email:     String,
    address:   String,
    city:      String,
    postCode:  String,
    country:   { type: String, default: 'United States' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = guest
    items:       [orderItemSchema],
    shipping:    shippingSchema,
    paymentMethod: { type: String, enum: ['card', 'paypal', 'apple'], default: 'card' },
    subtotal:    { type: Number, required: true },
    shippingCost:{ type: Number, required: true },
    tax:         { type: Number, required: true },
    total:       { type: Number, required: true },
    promoCode:   { type: String, default: null },
    discount:    { type: Number, default: 0 },
    status:      {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// Auto-generate order number before save
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const n = Math.floor(10000 + Math.random() * 90000);
    this.orderNumber = `SHP-${n}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
