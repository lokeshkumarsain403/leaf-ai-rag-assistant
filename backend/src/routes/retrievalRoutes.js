const express = require("express");
const router = express.Router();

const { searchDocuments } = require("../controllers/retrievalController");

router.post("/search", searchDocuments);

module.exports = router;