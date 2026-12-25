const supabase = require("../config/supabase");

const storeChunks = async (chunks, filename, documentKey) => {
  const records = chunks.map((chunk, index) => ({
    content: chunk.content,
    source: filename,
    title: filename,
    document_key: documentKey,
    section: `Section ${index + 1}`,
    chunk_index: index,
    embedding: chunk.embedding
  }));

  const { error } = await supabase
    .from("documents")
    .insert(records);

  if (error) throw error;

  return records;
};

module.exports = storeChunks;