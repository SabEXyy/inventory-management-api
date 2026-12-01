/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Sample Inventory Seeder: src/seed/seedInventory.js
 * Run: npm run seed
 * =============================================================================
 */

require("dotenv").config();
const mongoose = require("mongoose");
const connectDatabase = require("../config/db");
const Product = require("../models/Product");

const initialInventory = [
  {
    name: "Gigabit 8-Port Managed Switch",
    sku: "NETW-SW-108",
    category: "Networking",
    price: 2150,
    quantity: 16,
    reorderLevel: 6,
    supplier: "TP-Link Enterprise"
  },
  {
    name: "Cat6 Shielded Ethernet Patch Cable (10m)",
    sku: "NETW-CB-610",
    category: "Networking",
    price: 380,
    quantity: 7,
    reorderLevel: 15,
    supplier: "D-Link Supplies"
  },
  {
    name: "NVMe M.2 External Enclosure USB 3.2",
    sku: "STOR-EN-320",
    category: "Storage",
    price: 1290,
    quantity: 24,
    reorderLevel: 8,
    supplier: "Orico Tech"
  },
  {
    name: "1TB Portable Solid State Drive",
    sku: "STOR-SD-1000",
    category: "Storage",
    price: 6499,
    quantity: 3,
    reorderLevel: 5,
    supplier: "SanDisk Retail"
  },
  {
    name: "27-Inch IPS Full-HD Monitor Stand",
    sku: "PERI-MN-270",
    category: "Peripherals",
    price: 1450,
    quantity: 12,
    reorderLevel: 5,
    supplier: "AmazonBasics Pro"
  },
  {
    name: "Studio Condenser USB Microphone",
    sku: "PERI-MC-450",
    category: "Peripherals",
    price: 3200,
    quantity: 4,
    reorderLevel: 6,
    supplier: "Fifine Audio"
  },
  {
    name: "Digital Multimeter Auto-Ranging",
    sku: "LABE-MM-902",
    category: "Lab Equipment",
    price: 940,
    quantity: 29,
    reorderLevel: 10,
    supplier: "Fluke Distributors"
  },
  {
    name: "Soldering Iron Temperature Controlled Kit",
    sku: "LABE-SI-305",
    category: "Lab Equipment",
    price: 1120,
    quantity: 5,
    reorderLevel: 8,
    supplier: "Soldron Works"
  }
];

async function populateInventory() {
  try {
    await connectDatabase();
    let createdCount = 0;
    let existingCount = 0;

    for (const record of initialInventory) {
      const match = await Product.findOne({ sku: record.sku });
      if (match) {
        existingCount += 1;
      } else {
        await Product.create(record);
        createdCount += 1;
      }
    }

    console.log(`[Seed] Completed -> Added: ${createdCount}, Skipped existing: ${existingCount}`);
  } catch (err) {
    console.error("[Seed Error]", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

populateInventory();
