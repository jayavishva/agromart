# AgroMart (simple full-stack)

AgroMart is a beginner-friendly agriculture e-commerce web app where **farmers (sellers)** can list products and **customers (buyers)** can purchase using a **manual UPI QR** payment flow (no payment gateway).

## Features

- **Auth**: Register/Login with JWT, choose role (Seller/Customer)
- **Seller**: Add/Edit/Delete products + upload product images (Cloudinary), view orders, verify payment screenshot, mark paid/delivered
- **Customer**: Browse/search/filter products, product details, cart + checkout
- **Payment**: Checkout shows **UPI QR** + UPI ID → customer uploads payment screenshot → seller manually marks **Paid**
- **Admin (basic)**: View users/products/orders (requires admin account)

## Project structure

- `frontend/` React + Bootstrap (Vite)
- `backend/` Node.js + Express REST API + MongoDB

## Prerequisites

- Node.js 18+ (recommended)
- MongoDB (local) or MongoDB Atlas
- Cloudinary account

## Backend setup

1. Open a terminal in `backend/`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from the example:
   - Copy `backend/.env.example` to `backend/.env`
   - Set values (especially `MONGO_URI`, `JWT_SECRET`, and Cloudinary keys)

4. Run seed data (optional but recommended):

```bash
npm run seed
```

5. Start the API:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

## Frontend setup

1. Open a terminal in `frontend/`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from the example:
   - Copy `frontend/.env.example` to `frontend/.env`
   - Ensure `VITE_API_URL=http://localhost:5000`

4. Start the frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Demo accounts (after seeding)

- **Seller**: `seller@agromart.com` / `seller123` (UPI: `farmer@upi`)
- **Customer**: `customer@agromart.com` / `customer123`
- **Admin**: `admin@agromart.com` / `admin123`

## How the QR payment works
1. Customer adds products to cart and goes to checkout
2. Checkout creates an order and shows:
   - Seller UPI ID
   - QR code (UPI deep link payload)
3. Customer pays in any UPI app and uploads a screenshot
4. Seller opens Seller Dashboard → views screenshot → clicks **Mark Paid**

## Notes / Simplifications

- Checkout supports **one seller per order** (beginner-friendly). If cart has items from multiple sellers, it blocks checkout.
- Product and screenshot images are uploaded via backend to **Cloudinary**, and the returned URL is stored in MongoDB.

