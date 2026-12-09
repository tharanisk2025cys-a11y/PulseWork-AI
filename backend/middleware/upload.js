
const multer = require("multer");

// Temporarily store uploaded files in memory
const storage = multer.memoryStorage();

// Allow only PDF, JPG and JPEG
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
  ];

  const allowedExtensions = /\.(pdf|jpg|jpeg)$/i;

  if (
    allowedTypes.includes(file.mimetype) &&
    allowedExtensions.test(file.originalname)
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, JPG and JPEG files are allowed."));
  }
};

// Configure Multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
  },
});

module.exports = upload;
