const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ==========================================
// UPLOAD DIRECTORY
// Self-heals if missing (e.g. fresh clone,
// since uploads/ is gitignored).
// ==========================================

const uploadDir = path.join(__dirname, "../../", process.env.UPLOAD_DIR || "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ==========================================
// STORAGE
// Abstracted behind multer.diskStorage so this
// can later be swapped for Cloudinary/S3 storage
// engines without touching the controllers -
// they only ever see req.files / req.file with
// a `path`/`filename`.
// ==========================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `product-${unique}${ext}`);
  },
});

// ==========================================
// FILE FILTER - images only
// ==========================================

const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function fileFilter(req, file, cb) {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Only JPG, PNG or WEBP images are allowed"));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 5, // up to 5 images per product
  },
});

module.exports = upload;
