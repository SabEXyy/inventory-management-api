# Inventory Management Backend API — Web Dev Assignment 3

**Student Name:** Shourya Yadav  
**University Roll Number:** 2501660027  
**Technologies:** Node.js, Express.js, MongoDB, Mongoose, dotenv

A modular RESTful backend service for tracking warehouse products, atomic inventory stock updates, multi-criteria filtering/pagination, low-stock reporting, and category-level aggregations.

---

## 1. Prerequisites

- Node.js (v18+ LTS)
- MongoDB Community Server (local) or MongoDB Atlas URI
- Postman (`postman-examples.json` included)

---

## 2. Local Setup & Execution

1. Clone the repository:

   ```bash
   git clone https://github.com/SabEXyy/inventory-management-api.git
   cd inventory-management-api
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure your MongoDB URI:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/shourya_inventory_db
   NODE_ENV=development
   ```

4. *(Optional)* Seed sample inventory items (Networking, Storage, Peripherals, Lab Equipment):

   ```bash
   npm run seed
   ```

5. Start the API server:

   ```bash
   npm start
   ```

6. Visit `http://localhost:5000` to view the service info and available routes.

---

## 3. Automated Verification Tests

Run the built-in test suite:

```bash
npm test
```

---

## 4. API Endpoints Reference

Base URL: `http://localhost:5000`

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Service welcome & metadata |
| `GET` | `/api/health` | Server & database health status |
| `POST` | `/api/products` | Add a new inventory product |
| `GET` | `/api/products` | Query products (category, search, price range, sort, pagination) |
| `GET` | `/api/products/:id` | Fetch single product by MongoDB ID |
| `PUT` | `/api/products/:id` | Update product details |
| `DELETE` | `/api/products/:id` | Remove product from inventory |
| `PATCH` | `/api/products/:id/stock` | Atomic stock increment/decrement (prevents negative stock) |
| `GET` | `/api/products/low-stock` | List products at or below `reorderLevel` |
| `GET` | `/api/products/summary` | Category-wise aggregation summary |

---

## 5. Folder Architecture

```text
inventory-management-api/
├── src/
│   ├── config/db.js                  # MongoDB connection setup
│   ├── controllers/productController.js
│   ├── middleware/errorHandler.js
│   ├── middleware/notFound.js
│   ├── models/Product.js             # Schema, validation, indexes & virtuals
│   ├── routes/productRoutes.js
│   └── seed/seedInventory.js         # Sample warehouse data seeder
├── test/inventory.test.js            # Automated test suite
├── .env.example
├── .gitignore
├── package.json
├── postman-examples.json             # Complete Postman collection
├── README.md
└── server.js
```
