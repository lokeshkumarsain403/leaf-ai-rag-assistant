const deleteDocument = require("../services/deleteDocumentService");

const removeDocument = async (req, res) => {
  try {
    const { documentKey } = req.params;

    if (!documentKey) {
      return res.status(400).json({
        success: false,
        message: "Document key is required"
      });
    }

    const deletedRecords = await deleteDocument(documentKey);
console.log("Deleted records count:", deletedRecords.length);
    if (!deletedRecords || deletedRecords.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    console.error("Delete Document Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { removeDocument };