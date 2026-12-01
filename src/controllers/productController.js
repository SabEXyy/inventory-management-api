/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Product Controller: src/controllers/productController.js
 * =============================================================================
 */

const mongoose = require("mongoose");
const Product = require("../models/Product");

const catchAsync = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function sanitizeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validateObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /api/products
exports.createProduct = catchAsync(async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Product payload cannot be empty"
    });
  }

  const created = await Product.create(req.body);
  res.status(201).json(created);
});

// GET /api/products
exports.getProducts = catchAsync(async (req, res) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    sort = "-createdAt",
    page = 1,
    limit = 10
  } = req.query;

  const queryFilter = {};

  if (category) {
    queryFilter.category = new RegExp(`^${sanitizeRegex(category.trim())}$`, "i");
  }

  if (search) {
    const keywordPattern = new RegExp(sanitizeRegex(search.trim()), "i");
    queryFilter.$or = [
      { name: keywordPattern },
      { sku: keywordPattern },
      { supplier: keywordPattern }
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    queryFilter.price = {};
    if (minPrice !== undefined) {
      const low = Number(minPrice);
      if (!Number.isFinite(low) || low < 0) {
        return res.status(400).json({
          success: false,
          message: "minPrice must be a valid non-negative number"
        });
      }
      queryFilter.price.$gte = low;
    }
    if (maxPrice !== undefined) {
      const high = Number(maxPrice);
      if (!Number.isFinite(high) || high < 0) {
        return res.status(400).json({
          success: false,
          message: "maxPrice must be a valid non-negative number"
        });
      }
      queryFilter.price.$lte = high;
    }
    if (
      queryFilter.price.$gte !== undefined &&
      queryFilter.price.$lte !== undefined &&
      queryFilter.price.$gte > queryFilter.price.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "minPrice cannot exceed maxPrice"
      });
    }
  }

  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const sortableFields = [
    "name",
    "price",
    "quantity",
    "reorderLevel",
    "category",
    "createdAt",
    "updatedAt"
  ];
  const sortParam = String(sort || "-createdAt");
  const targetField = sortParam.startsWith("-") ? sortParam.slice(1) : sortParam;

  if (!sortableFields.includes(targetField)) {
    return res.status(400).json({
      success: false,
      message: `Unsupported sort field. Choose from: ${sortableFields.join(", ")}`
    });
  }

  const sortOrder = { [targetField]: sortParam.startsWith("-") ? -1 : 1 };

  const [products, total] = await Promise.all([
    Product.find(queryFilter)
      .sort(sortOrder)
      .skip((currentPage - 1) * perPage)
      .limit(perPage),
    Product.countDocuments(queryFilter)
  ]);

  res.status(200).json({
    success: true,
    total,
    page: currentPage,
    totalPages: Math.ceil(total / perPage),
    count: products.length,
    products
  });
});

// GET /api/products/:id
exports.getProductById = catchAsync(async (req, res) => {
  if (!validateObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  res.status(200).json(product);
});

// PUT /api/products/:id
exports.updateProduct = catchAsync(async (req, res) => {
  if (!validateObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const payload = req.body && typeof req.body === "object" ? req.body : {};
  const editableKeys = ["name", "sku", "category", "price", "quantity", "reorderLevel", "supplier"];
  const patchData = {};

  for (const key of editableKeys) {
    if (payload[key] !== undefined) patchData[key] = payload[key];
  }

  if (Object.keys(patchData).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one updatable product field"
    });
  }

  const updated = await Product.findByIdAndUpdate(req.params.id, patchData, {
    new: true,
    runValidators: true
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  res.status(200).json(updated);
});

// DELETE /api/products/:id
exports.deleteProduct = catchAsync(async (req, res) => {
  if (!validateObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  res.status(200).json({
    success: true,
    message: "Product removed from inventory",
    id: deleted._id
  });
});

// GET /api/products/low-stock
exports.getLowStockProducts = catchAsync(async (req, res) => {
  const lowStockItems = await Product.find({
    $expr: { $lte: ["$quantity", "$reorderLevel"] }
  }).sort({ quantity: 1 });

  res.status(200).json({
    success: true,
    count: lowStockItems.length,
    lowStockItems
  });
});

// GET /api/products/summary
exports.getCategorySummary = catchAsync(async (req, res) => {
  const summary = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: "$quantity" },
        totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
        avgPrice: { $avg: "$price" }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        category: "$_id",
        totalItems: 1,
        totalQuantity: 1,
        totalStockValue: { $round: ["$totalStockValue", 2] },
        avgPrice: { $round: ["$avgPrice", 2] }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    categories: summary.length,
    summary
  });
});

// PATCH /api/products/:id/stock
exports.adjustStock = catchAsync(async (req, res) => {
  if (!validateObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const delta = Number(req.body?.change);
  if (!Number.isInteger(delta) || delta === 0) {
    return res.status(400).json({
      success: false,
      message: "change must be a non-zero integer (positive to restock, negative to deduct)"
    });
  }

  const updated = await Product.findOneAndUpdate(
    { _id: req.params.id, quantity: { $gte: Math.max(0, -delta) } },
    { $inc: { quantity: delta } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const exists = await Product.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.status(400).json({
      success: false,
      message: "Insufficient stock available for deduction"
    });
  }

  res.status(200).json({
    success: true,
    message: "Stock adjusted successfully",
    product: updated
  });
});
