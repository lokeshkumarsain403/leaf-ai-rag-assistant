const supabase = require("../config/supabase");
const generateEmbedding = require("./embeddingService");

const retrieveDocuments = async (
  question,
  documentKey,
  matchCount = 5
) => {
  const queryEmbedding = await generateEmbedding(question);

  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
    filter_document_key: documentKey
  });

  if (error) throw error;
console.log("DOCUMENT KEY:", documentKey);
console.log("SUPABASE ERROR:", error);
console.log("SUPABASE DATA:", data);
console.log("DOCUMENT COUNT:", data?.length || 0);
  console.log("Retrieved documents:", data.length);

  return data || [];
};

module.exports = retrieveDocuments;