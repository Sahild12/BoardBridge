// ==========================================
// Seeds realistic demo IoT/hardware listings
// for interview / portfolio demos.
//
// Run with: node src/seed/seedProducts.js
// Safe to re-run - skips products that already
// exist (matched by name) instead of duplicating.
//
// Images use placehold.co (a stable placeholder
// image service) instead of hotlinked photos, so
// nothing ever shows a broken image during a demo.
// ==========================================

const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../../.env") });

const connectDB = require("../config/db");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");

const DEMO_SELLER = {
  name: "Demo Seller",
  email: "demo@boardbridge.com",
  password: "Demo12345",
  phone: "9876500000",
  location: "Kolhapur, Maharashtra",
};

function placeholderImage(text, bg) {
  const encoded = encodeURIComponent(text);
  return `https://placehold.co/700x525/${bg}/ffffff?text=${encoded}`;
}

const demoProducts = [
  {
    name: "Arduino Uno R3 (Original)",
    description:
      "Genuine Arduino Uno R3 board, barely used for a single semester project. Comes with USB cable. Fully tested, all pins working, no bent headers.",
    price: 650,
    condition: "NEW",
    location: "Kolhapur, Maharashtra",
    categorySlug: "development-boards",
    color: "1f2937",
  },
  {
    name: "ESP32 DevKit V1 (WiFi + Bluetooth)",
    description:
      "ESP32 30-pin dev board with built-in WiFi and Bluetooth. Great for IoT projects, home automation and sensor logging. Flashed and verified working with Arduino IDE.",
    price: 450,
    condition: "LIKE_NEW",
    location: "Pune, Maharashtra",
    categorySlug: "development-boards",
    color: "1f2937",
  },
  {
    name: "Raspberry Pi 4 Model B (4GB RAM)",
    description:
      "Raspberry Pi 4B, 4GB RAM variant. Used for a home server project, upgrading to an 8GB unit so letting this go. Includes official heatsink, no SD card.",
    price: 4200,
    condition: "USED",
    location: "Mumbai, Maharashtra",
    categorySlug: "development-boards",
    color: "1f2937",
  },
  {
    name: "DHT11 Temperature & Humidity Sensor",
    description:
      "DHT11 digital sensor module for measuring temperature and humidity. Simple 3-pin interface, works great with Arduino and ESP32 projects. Unused, still sealed.",
    price: 80,
    condition: "NEW",
    location: "Kolhapur, Maharashtra",
    categorySlug: "sensors",
    color: "065f46",
  },
  {
    name: "HC-SR04 Ultrasonic Distance Sensor",
    description:
      "HC-SR04 ultrasonic ranging module, 2cm-400cm detection range. Ideal for obstacle avoidance robots and distance-measuring projects. Bought two by mistake, selling one.",
    price: 60,
    condition: "NEW",
    location: "Nagpur, Maharashtra",
    categorySlug: "sensors",
    color: "065f46",
  },
  {
    name: '0.96" OLED Display Module (SSD1306, I2C)',
    description:
      "128x64 monochrome OLED display, I2C interface, 4 pins. Crisp display, no dead pixels. Used briefly for a clock project, works perfectly.",
    price: 180,
    condition: "LIKE_NEW",
    location: "Pune, Maharashtra",
    categorySlug: "display-screens",
    color: "312e81",
  },
  {
    name: "HC-05 Bluetooth Serial Module",
    description:
      "HC-05 Bluetooth-to-serial module for wireless Arduino communication. Paired and tested with a phone app before listing. Minor scuff on the casing, fully functional.",
    price: 250,
    condition: "USED",
    location: "Kolhapur, Maharashtra",
    categorySlug: "modules",
    color: "7c2d12",
  },
  {
    name: "SG90 Micro Servo Motor",
    description:
      "SG90 9g micro servo, 180-degree rotation. Commonly used in robotic arms and RC projects. New in packaging, never installed.",
    price: 120,
    condition: "NEW",
    location: "Nashik, Maharashtra",
    categorySlug: "motors",
    color: "78350f",
  },
  {
    name: "Full-Size Solderless Breadboard (830 points)",
    description:
      "830 tie-point solderless breadboard, standard full size. A few strips lightly used but all contacts tested and working reliably.",
    price: 90,
    condition: "USED",
    location: "Mumbai, Maharashtra",
    categorySlug: "breadboards",
    color: "1e3a8a",
  },
  {
    name: "12V 2A DC Power Adapter",
    description:
      "12V 2A regulated power adapter with a standard 5.5mm barrel jack. Used for a short-lived home automation setup, works reliably, no voltage drops.",
    price: 199,
    condition: "LIKE_NEW",
    location: "Kolhapur, Maharashtra",
    categorySlug: "power-supplies",
    color: "991b1b",
  },
  {
    name: "Male-to-Male Jumper Wires (40 pcs)",
    description:
      "Pack of 40 male-to-male jumper wires, assorted colors, 20cm length. Great for breadboard prototyping. Opened pack, about 35 wires remaining.",
    price: 70,
    condition: "USED",
    location: "Pune, Maharashtra",
    categorySlug: "jumper-wires",
    color: "155e75",
  },
  {
    name: "Assorted Resistor Kit (500 pcs, 1/4W)",
    description:
      "500-piece assorted resistor kit covering common values from 10 ohm to 1M ohm, organized in a small storage box. Unused, purchased for a course that got cancelled.",
    price: 150,
    condition: "NEW",
    location: "Kolhapur, Maharashtra",
    categorySlug: "basic-components",
    color: "4c1d95",
  },
];

async function seed() {
  await connectDB();

  // ==========================================
  // DEMO SELLER
  // ==========================================

  let seller = await User.findOne({ email: DEMO_SELLER.email });

  if (!seller) {
    seller = await User.create(DEMO_SELLER); // password gets hashed by the pre-save hook
    console.log(`Created demo seller: ${DEMO_SELLER.email} / ${DEMO_SELLER.password}`);
  } else {
    console.log(`Demo seller already exists: ${DEMO_SELLER.email}`);
  }

  // ==========================================
  // DEMO PRODUCTS
  // ==========================================

  for (const item of demoProducts) {
    const exists = await Product.findOne({ name: item.name, seller: seller._id });

    if (exists) {
      console.log(`Skipped (already exists): ${item.name}`);
      continue;
    }

    const category = await Category.findOne({ slug: item.categorySlug });

    if (!category) {
      console.log(`Skipped (category "${item.categorySlug}" not found - run seedCategories.js first): ${item.name}`);
      continue;
    }

    await Product.create({
      name: item.name,
      description: item.description,
      price: item.price,
      condition: item.condition,
      location: item.location,
      category: category._id,
      seller: seller._id,
      images: [placeholderImage(item.name, item.color)],
      status: "ACTIVE",
    });

    console.log(`Seeded product: ${item.name}`);
  }

  console.log("\nDemo product seeding complete.");
  console.log(`Log in as the demo seller with: ${DEMO_SELLER.email} / ${DEMO_SELLER.password}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
