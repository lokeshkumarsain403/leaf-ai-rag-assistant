require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const generateAnswer = async (question, context) => {

  const prompt = `${context || "No relevant context found."}

Question:
${question}

Answer:`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt
  });

  return response.text;
};

module.exports = generateAnswer;