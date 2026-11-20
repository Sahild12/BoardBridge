# BoardBridge

A full-stack MERN marketplace for buying and selling IoT hardware, development boards, sensors, components, cables, displays, and other electronics.

## Features

- JWT authentication (register / login / persistent sessions)
- Protected routes on both frontend and backend
- Product browsing with search, category/condition/price filtering, sorting, and pagination
- Seller listings with Multer-based image upload
- Cart backed by the database (per-user, quantity management, price snapshots)
- Checkout → Order creation with shipping details, item snapshots, and totals
- Order history and cancellation
- Seller dashboard (listings, sold count, orders, revenue)
- User profile view/edit
- Centralized error handling and consistent API response format

## Tech Stack

**Frontend:** React, React Router, JavaScript, CSS, Vite
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, CORS, dotenv

## Folder Structure

```
BoardBridge/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/       (auth, product, category, cart, order, user)
│   │   ├── middleware/        (auth, upload, error handling)
│   │   ├── models/            (User, Product, Category, Cart, Order)
│   │   ├── routes/
│   │   ├── seed/seedCategories.js
│   │   ├── utils/             (generateToken, response)
│   │   └── server.js
│   ├── uploads/                (product images, gitignored)
│   └── .env
├── frontend/
│   └── src/
│       ├── api/                (authApi, productApi, categoryApi, cartApi, orderApi, userApi)
│       ├── context/             (AuthProvider, CartProvider — backend-backed)
│       ├── pages/
│       └── components/
└── docs/
    └── BoardBridge.postman_collection.json
```

## Environment Variables (`backend/.env`)

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<url-encoded-password>@<cluster>.mongodb.net/?appName=Cluster0
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=uploads
```

**Important:** if your database password contains special characters (`@`, `#`, `%`, etc.), URL-encode them (`@` → `%40`) or the connection string will fail to parse.

## MongoDB Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and password.
3. Under **Network Access**, allowlist your current IP (or `0.0.0.0/0` for local development).
4. Copy the connection string into `MONGO_URI` in `backend/.env`.
5. Seed the default categories:
   ```
   cd backend
   node src/seed/seedCategories.js
   ```
6. (Optional, recommended for demos) Seed realistic demo IoT hardware listings — 12 products across every category (Arduino Uno, ESP32, Raspberry Pi 4, sensors, OLED display, Bluetooth module, servo motor, breadboard, power adapter, jumper wires, resistor kit), owned by a demo seller account:
   ```
   node src/seed/seedProducts.js
   ```
   This creates a demo seller (`demo@boardbridge.com` / `Demo12345`) and is safe to re-run — it skips products that already exist instead of duplicating them. Product images use a stable placeholder service, so nothing ever shows a broken image mid-demo. Or run both seed scripts in one go: `npm run seed:demo`.

## Running the Backend

```
cd backend
npm install
npm run dev
```

Server runs at `http://localhost:5000`. Health check: `GET /api/health`.

## Running the Frontend

```
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Authentication Flow

1. `POST /api/auth/register` — creates a user with a bcrypt-hashed password.
2. `POST /api/auth/login` — verifies credentials, returns a JWT + user object.
3. The frontend stores the JWT in `localStorage` (`boardbridgeToken`) and attaches it as `Authorization: Bearer <token>` on every subsequent request via the shared `src/api/api.js` client.
4. `GET /api/auth/me` is used on app load to restore the session from a stored token.
5. Protected React routes redirect unauthenticated users to `/login`; protected API routes use the `protect` middleware, which verifies the JWT and attaches `req.user`.

## Image Upload

Sellers upload real image files (not URLs) from the `SellHardware` page. Multer validates file type (JPG/PNG/WEBP) and size (≤5MB, up to 5 images), stores them in `backend/uploads/`, and the API returns full `/uploads/<filename>` URLs. The storage layer is isolated behind `uploadMiddleware.js` so it can later be swapped for Cloudinary/S3 without touching the product controller.

## Search, Filter, Sort, Pagination

`GET /api/products` supports:
- `search` — matches name, description, and category name
- `category` — accepts a category ObjectId, slug, or name
- `condition` — `NEW` | `LIKE_NEW` | `USED`
- `minPrice` / `maxPrice`
- `location`
- `sort` — `priceAsc` | `priceDesc` | `newest` | `oldest` | `nameAsc` | `nameDesc`
- `page` / `limit` — response includes a `pagination` object

## Cart

One cart per user (`Cart.user` is unique). Adding an existing item increases its quantity; decreasing to zero removes it. All cart routes require authentication, and a user can never read or modify another user's cart (enforced server-side via `req.user._id`).

## Orders

Checkout reads the authenticated user's cart, validates each product is still `ACTIVE`, snapshots name/price/quantity into the order, marks the products `SOLD`, and clears the cart — all in `orderController.createOrder`. No real payment gateway is wired in; the flow is structured so one can be dropped in without restructuring the order model.

## API Testing

A Postman collection covering every endpoint (including the negative-path cases: duplicate registration, invalid login, missing token, unauthorized product edits) is at `docs/BoardBridge.postman_collection.json`. Import it into Postman, set the `baseUrl`, `token`, `categoryId`, `productId`, and `orderId` collection variables as you go.

## Future Improvements

- Real payment gateway integration (Razorpay/Stripe)
- Cloudinary/S3 image storage
- Admin dashboard UI for category/user/order management
- Product reviews and ratings
- Wishlist
- Email notifications on order status changes
