# SHAPA — Backend (Node.js + Express + MongoDB)

REST API for the SHAPA Fashion Store. Pairs with `shapa-frontend`.

---

## Stack

| Layer    | Tech |
|----------|------|
| Runtime  | Node.js 18+ |
| Framework| Express 4 |
| Database | MongoDB (Mongoose) |
| Auth     | JWT (jsonwebtoken) |
| Security | bcryptjs, express-rate-limit, express-validator |

---

## Quick Start

### 1. Install dependencies
```bash
cd shapa-backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGO_URI (local or Atlas) and JWT_SECRET
```

### 3. Seed the database
```bash
npm run seed
# Inserts 8 products + creates admin user
```

### 4. Start the server
```bash
npm run dev   # development (nodemon)
npm start     # production
```

Server starts at **http://localhost:5000**

---

## API Reference

### Auth  `/api/auth`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register a new customer |
| POST | `/login` | Login (email+password or username+password for admin) |
| GET  | `/me` | Get current user (requires Bearer token) |
| PUT  | `/me` | Update profile (requires Bearer token) |

**Login body (customer):**
```json
{ "email": "user@example.com", "password": "secret" }
```

**Login body (admin):**
```json
{ "username": "admin", "password": "shapa2025" }
```

**Response:**
```json
{ "token": "<jwt>", "user": { "_id": "...", "email": "...", "role": "user" } }
```

---

### Products  `/api/products`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Public | List products — `?category=Women&badge=Sale&search=linen&page=1&limit=20` |
| GET | `/:id` | Public | Get single product |
| POST | `/` | Admin | Create product |
| PUT | `/:id` | Admin | Update product |
| DELETE | `/:id` | Admin | Soft-delete product |

---

### Orders  `/api/orders`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Optional | Place an order (guest or logged-in) |
| GET | `/my` | User | Current user's orders |
| GET | `/:id` | User/Admin | Single order |
| GET | `/` | Admin | All orders — `?status=Pending&page=1` |
| PUT | `/:id/status` | Admin | Update order status |
| POST | `/validate-promo` | Public | Validate a promo code |

**Place order body:**
```json
{
  "items": [{ "product": "<product_id>", "size": "M", "qty": 2 }],
  "shipping": { "firstName": "Jane", "lastName": "Doe", "email": "jane@email.com", "address": "123 Main St", "city": "New York", "postCode": "10001", "country": "United States" },
  "paymentMethod": "card",
  "promoCode": "SHAPA10"
}
```

**Promo codes:** `SHAPA10` (10%), `WELCOME` (15%), `SALE20` (20%)

---

### Admin  `/api/admin`  _(admin JWT required)_

| Method | Path | Description |
|--------|------|-------------|
| GET | `/stats` | Revenue, order count, customer count |
| GET | `/top-products` | Top 5 products by revenue |
| GET | `/customers` | All customers with order stats |

---

### Health check
```
GET /api/health
```

---

## Project Structure

```
shapa-backend/
├── config/
│   └── db.js              # Mongoose connection
├── src/
│   ├── server.js          # Express app + startup
│   ├── seed.js            # DB seeder
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   └── admin.js
│   └── middleware/
│       ├── auth.js        # protect + adminOnly
│       └── errorHandler.js
└── .env.example
```

---

## Running with the Frontend

1. Start backend: `npm run dev` → http://localhost:5000
2. Start frontend: `npm run dev` → http://localhost:5173

The Vite dev server proxies `/api/*` to `localhost:5000`, so no CORS issues in development.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/shapa` | MongoDB connection string |
| `JWT_SECRET` | _(required)_ | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `ADMIN_USERNAME` | `admin` | Admin username (seed only) |
| `ADMIN_PASSWORD` | `shapa2025` | Admin password (seed only) |
| `CLIENT_URL` | `http://localhost:5173` | Frontend URL for CORS |
