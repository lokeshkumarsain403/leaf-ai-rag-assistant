const supabase = require("../config/supabase");

const deleteDocument = async (documentKey) => {
  const { data, error } = await supabase
    .from("documents")
    .delete()
    .eq("document_key", documentKey)
    .select("id");

  if (error) {
    throw error;
  }

  return data;
};

module.exports = deleteDocument;