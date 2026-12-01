/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Mongoose Data Model: src/models/Product.js
 * =============================================================================
 */

const mongoose = require("mongoose");

const inventoryProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is mandatory"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters long"],
      maxlength: [100, "Product name cannot be longer than 100 characters"]
    },
    sku: {
      type: String,
      required: [true, "SKU code is mandatory"],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, "SKU code must contain at least 3 characters"]
    },
    category: {
      type: String,
      required: [true, "Category is mandatory"],
      trim: true
    },
    price: {
      type: Number,
      required: [true, "Unit price is mandatory"],
      min: [0, "Unit price must be zero or positive"]
    },
    quantity: {
      type: Number,
      required: [true, "Stock quantity is mandatory"],
      min: [0, "Stock quantity cannot drop below zero"],
      validate: {
        validator: Number.isInteger,
        message: "Stock quantity must be an integer"
      }
    },
    reorderLevel: {
      type: Number,
      required: [true, "Reorder threshold is mandatory"],
      min: [0, "Reorder threshold cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Reorder threshold must be an integer"
      },
      default: 10
    },
    supplier: {
      type: String,
      trim: true,
      default: "Unassigned Supplier"
    }
  },
  { timestamps: true }
);

inventoryProductSchema.index({ category: 1, price: 1 });

inventoryProductSchema.virtual("stockValue").get(function () {
  return Number((this.price * this.quantity).toFixed(2));
});

inventoryProductSchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.reorderLevel;
});

inventoryProductSchema.set("toJSON", { virtuals: true });
inventoryProductSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Product", inventoryProductSchema);
