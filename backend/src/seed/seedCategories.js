// ==========================================
// Seeds the default BoardBridge categories.
// Run with: node src/seed/seedCategories.js
// Safe to re-run - uses upsert, won't duplicate.
// ==========================================

const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../../.env") });

const connectDB = require("../config/db");
const Category = require("../models/Category");
const { slugify } = require("../controllers/categoryController");

const defaultCategories = [
  { name: "Development Boards", description: "Arduino, ESP32, Raspberry Pi and other development boards." },
  { name: "Sensors", description: "Temperature, humidity, ultrasonic, motion and other sensors." },
  { name: "Jumper Wires", description: "Male-to-male, male-to-female and female-to-female jumper wires." },
  { name: "Display Screens", description: "LCD, OLED, TFT and other display modules." },
  { name: "Basic Components", description: "Resistors, capacitors, LEDs, diodes and other components." },
  { name: "Cables", description: "USB cables, connector cables and other electronic cables." },
  { name: "Modules", description: "Relay, Bluetooth, Wi-Fi and other electronic modules." },
  { name: "Motors", description: "DC motors, servo motors, stepper motors and motor components." },
  { name: "Breadboards", description: "Breadboards and prototyping boards." },
  { name: "Power Supplies", description: "Power adapters, batteries and power modules." },
  { name: "Other", description: "Anything else that doesn't fit the categories above." },
];

async function seed() {
  await connectDB();

  for (const cat of defaultCategories) {
    const slug = slugify(cat.name);

    await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name: cat.name, slug, description: cat.description, image: "" } },
      { upsert: true, new: true }
    );

    console.log(`Seeded category: ${cat.name}`);
  }

  console.log("Category seeding complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
