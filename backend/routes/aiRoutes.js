const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
  generateProjectDescription,
  generateTaskSummary,
  processDocument,
  askAboutProjects,
  askAboutProjectDocuments,
  getDocumentProjects,
} = require("../controllers/aiController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// In-memory document upload.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only PDF and DOCX files are allowed")
      );
    }

    cb(null, true);
  },
});

// Generate project description.
router.post(
  "/generate-project-description",
  protect,
  authorize("admin", "manager"),
  generateProjectDescription
);

// Generate task summaries.
router.post(
  "/task-summary",
  protect,
  authorize("admin", "manager", "employee"),
  generateTaskSummary
);

// Get projects accessible to the logged-in user.
router.get(
  "/document-projects",
  protect,
  authorize("admin", "manager", "employee"),
  getDocumentProjects
);

// Upload and analyze documents using Pinecone RAG.
router.post(
  "/document-assistant",
  protect,
  authorize("admin", "manager", "employee"),
  upload.single("document"),
  processDocument
);

// Ask AI about project database records.
router.post(
  "/ask-projects",
  protect,
  authorize("admin", "manager", "employee"),
  askAboutProjects
);

// Ask AI about previously uploaded project documents.
router.post(
  "/ask-project-documents",
  protect,
  authorize("admin", "manager", "employee"),
  askAboutProjectDocuments
);

// Multer error handling.
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Document must be smaller than 5 MB"
          : error.message,
    });
  }

  if (
    error.message ===
    "Only PDF and DOCX files are allowed"
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;