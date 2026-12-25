const retrieveDocuments = require("../services/retrievalService");
const rerankDocuments = require("../services/rerankService");
const generateAnswer = require("../services/llmService");

const NO_ANSWER =
  "The answer is not available in the uploaded documents.";

const searchDocuments = async (req, res) => {
  try {
    const { question, documentKey } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question"
      });
    }

    if (!documentKey) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF document"
      });
    }

    // Step 1: Retrieve documents
    const retrievedDocs = await retrieveDocuments(
      question,
      documentKey,
      5
    );

    if (!retrievedDocs || retrievedDocs.length === 0) {
      return res.status(200).json({
        success: true,
        question,
        answer: NO_ANSWER,
        sources: []
      });
    }

    // Step 2: Rerank documents
    const rerankedDocs = await rerankDocuments(
      question,
      retrievedDocs
    );

    // Step 3: Use top reranked documents
    // No strict score threshold
    const selectedDocs =
      rerankedDocs.length > 0 ? rerankedDocs : retrievedDocs;

    // Step 4: Prepare context
    const context = selectedDocs
      .map((doc) => doc.content)
      .join("\n\n");

    // Step 5: Generate answer
    const answer = await generateAnswer(question, context);

    // Step 6: Send response
    return res.status(200).json({
      success: true,
      question,
      answer: answer || NO_ANSWER,
      sources: selectedDocs.map((doc) => ({
        id: doc.id,
        source: doc.source,
        section: doc.section,
        similarity: doc.similarity,
        rerankScore: doc.rerankScore
      }))
    });

  } catch (error) {
    console.error("RAG Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { searchDocuments };