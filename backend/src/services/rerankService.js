require("dotenv").config();

const { CohereClientV2 } = require("cohere-ai");

const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY
});

const rerankDocuments = async (question, documents) => {
  if (!documents || documents.length === 0) {
    return [];
  }

  const response = await cohere.rerank({
    model: "rerank-v3.5",
    query: question,
    documents: documents.map((doc) => doc.content),
    topN: 3
  });
console.log(
  "Cohere Rerank Scores:",
  response.results.map((result) => ({
    index: result.index,
    score: result.relevanceScore
  }))
);
  return response.results.map((result) => ({
    ...documents[result.index],
    rerankScore: result.relevanceScore
  }));
};

module.exports = rerankDocuments;