const crypto = require("crypto");

const extractPDFText = require("../services/pdfService");
const chunkText = require("../services/chunkingService");
const generateEmbedding = require("../services/embeddingService");
const storeChunks = require("../services/vectorService");

const processPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload PDF"
      });
    }

    // Generate unique ID for every PDF
    const documentKey = crypto.randomBytes(16).toString("hex");

    // Extract PDF text
    const text = await extractPDFText(req.file.buffer);

    if (!text.trim()) {
      return res.status(400).json({
        success: false,
        message: "No readable text found"
      });
    }

    // Chunking
    const chunks = chunkText(text);

    // Generate embeddings
    const embeddedChunks = [];

    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk);

      embeddedChunks.push({
        content: chunk,
        embedding
      });
    }

    // Store chunks with unique document ID
    const savedData = await storeChunks(
      embeddedChunks,
      req.file.originalname,
      documentKey
    );

    res.json({
      success: true,
      message: "PDF processed and stored successfully",
      documentKey,
      filename: req.file.originalname,
      totalChunks: chunks.length,
      storedRecords: savedData.length
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { processPDF };