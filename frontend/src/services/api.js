const API_URL = "https://leaf-ai-rag-assistant.onrender.com/api";
export const checkBackend = async () => {
  const response = await fetch(`${API_URL}/health`);
  return response.json();
};

export const askQuestion = async (question, documentKey) => {
  const response = await fetch(`${API_URL}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      question,
      documentKey
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};
export const uploadPDF = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(`${API_URL}/documents/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "PDF upload failed");
  }

  return data;
};
// Delete PDF
export const deletePDF = async (documentKey) => {
  const response = await fetch(
    `${API_URL}/documents/${documentKey}`,
    {
      method: "DELETE",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "PDF deletion failed");
  }

  return data;
};