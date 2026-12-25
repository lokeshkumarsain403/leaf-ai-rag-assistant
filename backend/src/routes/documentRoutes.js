const express = require("express");
const router = express.Router();

const upload = require("../utils/upload");

const {
  processPDF
} = require("../controllers/documentController");

const {
  removeDocument
} = require("../controllers/deleteDocumentController");

// PDF Upload
router.post("/upload", upload.single("file"), processPDF);

// PDF Delete
router.delete("/:documentKey", removeDocument);

module.exports = router;