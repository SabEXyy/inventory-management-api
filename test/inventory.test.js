/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Automated Verification Suite: test/inventory.test.js
 * Run: npm test
 * =============================================================================
 */

const assert = require("node:assert/strict");
const http = require("node:http");
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const app = require("../src/app");

function sendHttp(server, method, path, payload = null) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: { "Content-Type": "application/json" }
      },
      (res) => {
        let buffer = "";
        res.on("data", (d) => (buffer += d));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(buffer) });
          } catch {
            resolve({ status: res.statusCode, raw: buffer });
          }
        });
      }
    );
    req.on("error", reject);
    if (payload !== null) {
      req.write(typeof payload === "string" ? payload : JSON.stringify(payload));
    }
    req.end();
  });
}

async function executeSuite() {
  const mockId = new mongoose.Types.ObjectId().toString();
  const mockProduct = {
    _id: mockId,
    name: "Gigabit 8-Port Managed Switch",
    sku: "NETW-SW-108",
    category: "Networking",
    price: 2150,
    quantity: 16,
    reorderLevel: 6,
    supplier: "TP-Link Enterprise",
    stockValue: 34400,
    isLowStock: false
  };

  const originals = {
    create: Product.create,
    find: Product.find,
    countDocuments: Product.countDocuments,
    findById: Product.findById,
    findByIdAndUpdate: Product.findByIdAndUpdate,
    findByIdAndDelete: Product.findByIdAndDelete,
    aggregate: Product.aggregate,
    findOneAndUpdate: Product.findOneAndUpdate,
    exists: Product.exists
  };

  Product.create = async (data) => {
    const instance = new Product(data);
    await instance.validate();
    return { ...instance.toObject(), _id: mockId };
  };
  Product.find = () => {
    const q = {
      sort() { return q; },
      skip() { return q; },
      limit() { return Promise.resolve([mockProduct]); }
    };
    q.then = (res, rej) => Promise.resolve([mockProduct]).then(res, rej);
    return q;
  };
  Product.countDocuments = async () => 1;
  Product.findById = async (id) => (id === mockId ? mockProduct : null);
  Product.findByIdAndUpdate = async (id, patch) =>
    id === mockId ? { ...mockProduct, ...patch } : null;
  Product.findByIdAndDelete = async (id) => (id === mockId ? mockProduct : null);
  Product.aggregate = async () => [
    {
      category: "Networking",
      totalItems: 1,
      totalQuantity: 16,
      totalStockValue: 34400,
      avgPrice: 2150
    }
  ];
  Product.findOneAndUpdate = async (filter) => {
    if (filter._id !== mockId || filter.quantity.$gte > mockProduct.quantity) return null;
    return { ...mockProduct, quantity: mockProduct.quantity - 3 };
  };
  Product.exists = async ({ _id }) => (_id === mockId ? { _id } : null);

  const server = app.listen(0);
  let checksPassed = 0;

  try {
    // 1. Root & Health routes
    const home = await sendHttp(server, "GET", "/");
    assert.equal(home.status, 200);
    assert.equal(home.body.student, "Shourya Yadav");
    assert.equal(home.body.rollNo, "2501660027");

    const health = await sendHttp(server, "GET", "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.ok, true);
    checksPassed++;

    // 2. Model virtuals & SKU uppercase normalization
    const doc = new Product({
      name: "USB-C Hub",
      sku: "peri-hb-01",
      category: "Peripherals",
      price: 500,
      quantity: 4,
      reorderLevel: 5
    });
    assert.equal(doc.sku, "PERI-HB-01");
    assert.equal(doc.stockValue, 2000);
    assert.equal(doc.isLowStock, true);
    checksPassed++;

    // 3. Create & empty payload guard
    const created = await sendHttp(server, "POST", "/api/products", {
      name: "Gigabit 8-Port Managed Switch",
      sku: "NETW-SW-108",
      category: "Networking",
      price: 2150,
      quantity: 16,
      reorderLevel: 6,
      supplier: "TP-Link Enterprise"
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.sku, "NETW-SW-108");

    const emptyPost = await sendHttp(server, "POST", "/api/products", {});
    assert.equal(emptyPost.status, 400);
    checksPassed++;

    // 4. Query filtering, price guards & sort checks
    const listed = await sendHttp(server, "GET", "/api/products?category=Networking&sort=-price");
    assert.equal(listed.status, 200);
    assert.equal(listed.body.total, 1);

    const invalidPrice = await sendHttp(server, "GET", "/api/products?minPrice=abc");
    assert.equal(invalidPrice.status, 400);

    const invalidSort = await sendHttp(server, "GET", "/api/products?sort=unknown");
    assert.equal(invalidSort.status, 400);
    checksPassed++;

    // 5. Get single product + invalid ObjectId handling
    const single = await sendHttp(server, "GET", `/api/products/${mockId}`);
    assert.equal(single.status, 200);
    const badId = await sendHttp(server, "GET", "/api/products/bad-id-123");
    assert.equal(badId.status, 400);
    checksPassed++;

    // 6. Update & stock adjustment
    const updated = await sendHttp(server, "PUT", `/api/products/${mockId}`, { price: 2299 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.price, 2299);

    const adjusted = await sendHttp(server, "PATCH", `/api/products/${mockId}/stock`, { change: -3 });
    assert.equal(adjusted.status, 200);
    assert.equal(adjusted.body.product.quantity, 13);

    const zeroStock = await sendHttp(server, "PATCH", `/api/products/${mockId}/stock`, { change: 0 });
    assert.equal(zeroStock.status, 400);
    checksPassed++;

    // 7. Low-stock & summary reports
    const low = await sendHttp(server, "GET", "/api/products/low-stock");
    assert.equal(low.status, 200);
    assert.equal(low.body.count, 1);

    const summary = await sendHttp(server, "GET", "/api/products/summary");
    assert.equal(summary.status, 200);
    assert.equal(summary.body.categories, 1);
    checksPassed++;

    // 8. Delete & 404 fallback
    const removed = await sendHttp(server, "DELETE", `/api/products/${mockId}`);
    assert.equal(removed.status, 200);

    const missing = await sendHttp(server, "GET", "/api/does-not-exist");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
    checksPassed++;

    console.log(`All ${checksPassed} inventory verification test groups PASSED!`);
  } finally {
    Object.assign(Product, originals);
    server.close();
  }
}

executeSuite().catch((err) => {
  console.error("Test suite error:", err);
  process.exit(1);
});
