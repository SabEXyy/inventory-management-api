/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Express Router: src/routes/productRoutes.js
 * =============================================================================
 */

const express = require("express");
const controller = require("../controllers/productController");

const router = express.Router();

// Register static aggregation/report routes ahead of dynamic :id parameter
router.get("/low-stock", controller.getLowStockProducts);
router.get("/summary", controller.getCategorySummary);

router.route("/")
  .post(controller.createProduct)
  .get(controller.getProducts);

router.route("/:id")
  .get(controller.getProductById)
  .put(controller.updateProduct)
  .delete(controller.deleteProduct);

router.patch("/:id/stock", controller.adjustStock);

module.exports = router;
