# Leaf AI – Mini RAG AI Assistant

## 1. Project Overview

Leaf AI is a Mini Retrieval-Augmented Generation (RAG) AI Assistant that allows users to upload PDF documents and ask questions based on their selected documents.

The system retrieves relevant information from uploaded PDFs and generates answers using AI. It is designed to provide document-based answers instead of relying only on general knowledge.

## 2. Technologies Used

### Frontend
- React.js
- Vite
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- Multer
- pdf-parse

### Database
- Supabase
- PostgreSQL
- pgvector

### AI and Retrieval
- Google Gemini
- Gemini Embeddings
- Cohere Rerank

## 3. Main Features

- Upload PDF documents.
- Extract text from PDF files.
- Split extracted text into smaller chunks.
- Generate vector embeddings.
- Store embeddings in Supabase.
- Retrieve relevant document chunks.
- Rerank retrieved results using Cohere.
- Generate answers using Google Gemini.
- Ask questions from a selected PDF.
- Upload and manage multiple PDF documents.
- Maintain chat history.
- Display answer sources.
- Show response time and approximate token usage.
- Handle questions whose answers are not available in the document.

## 4. System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Node.js / Express Backend]
    C --> D[PDF Text Extraction]
    D --> E[Text Chunking]
    E --> F[Gemini Embeddings]
    F --> G[Supabase Vector Database]
    H[User Question] --> I[Question Embedding]
    I --> J[Document Retrieval]
    G --> J
    J --> K[Cohere Reranking]
    K --> L[Gemini LLM]
    L --> M[Answer with Sources]
    M --> B
```

## 5. Project Structure

```text
Mini-RAG-AI-Assistant/
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── services/
│           └── api.js
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── routes/
│       └── services/
│
└── README.md
```

## 6. Installation and Setup

### Prerequisites
- Node.js
- npm
- Supabase account
- Google Gemini API key
- Cohere API key

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Start Backend

From the backend folder, run:

```bash
node src/server.js
```

## 7. Environment Variables

Configure these variables in `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
COHERE_API_KEY=your_cohere_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Never upload your actual API keys or `.env` file to GitHub.

## 8. Working Process

1. User uploads a PDF document.
2. Backend extracts text from the PDF.
3. Extracted text is divided into chunks.
4. Gemini generates embeddings for the chunks.
5. Embeddings are stored in Supabase.
6. User asks a question about the selected PDF.
7. The system retrieves relevant chunks.
8. Cohere reranks the retrieved chunks.
9. Gemini generates an answer using the retrieved context.
10. The frontend displays the answer and its sources.

## 9. Conclusion

Leaf AI demonstrates how Retrieval-Augmented Generation can be used to build an AI-powered document question-answering system.

It combines vector search, embeddings, reranking and large language models to make information retrieval from PDF documents easier and more efficient.

## 10. Future Enhancements

- Deploy the application online.
- Improve answer accuracy and source citations.
- Add support for more document formats.
- Improve document management.
- Add user authentication.
