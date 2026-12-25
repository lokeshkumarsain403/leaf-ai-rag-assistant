import { useState, useEffect } from "react";
import { askQuestion, uploadPDF, deletePDF } from "./services/api";
import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Chat history
  const [chatHistory, setChatHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chatHistory")) || [];
    } catch {
      return [];
    }
  });

  const [currentChatId, setCurrentChatId] = useState(() => {
    return localStorage.getItem("currentChatId") || Date.now().toString();
  });

  const [messages, setMessages] = useState(() => {
    try {
      const history = JSON.parse(localStorage.getItem("chatHistory")) || [];
      const savedId = localStorage.getItem("currentChatId");
      return history.find((chat) => chat.id === savedId)?.messages || [];
    } catch {
      return [];
    }
  });

  // Multiple PDF documents
  const [documents, setDocuments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ragDocuments")) || [];
    } catch {
      return [];
    }
  });

  const [selectedDocumentKey, setSelectedDocumentKey] = useState(
    () => localStorage.getItem("selectedDocumentKey") || ""
  );

  // Save data in localStorage
  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem("currentChatId", currentChatId);
  }, [currentChatId]);

  useEffect(() => {
    localStorage.setItem("ragDocuments", JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem("selectedDocumentKey", selectedDocumentKey);
  }, [selectedDocumentKey]);

  // Update the current conversation when messages change
  useEffect(() => {
    if (messages.length === 0) return;

    setChatHistory((prev) => {
      const firstQuestion = messages.find((msg) => msg.role === "user");
      const title = firstQuestion
        ? firstQuestion.text.slice(0, 30)
        : "New Conversation";

      const updatedChat = {
        id: currentChatId,
        title,
        messages,
      };

      const exists = prev.some((chat) => chat.id === currentChatId);

      if (exists) {
        return prev.map((chat) =>
          chat.id === currentChatId ? updatedChat : chat
        );
      }

      return [updatedChat, ...prev];
    });
  }, [messages, currentChatId]);

  // PDF Upload
  const handleUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Please select a PDF file.");
      return;
    }

    try {
      setUploading(true);

      const result = await uploadPDF(file);

      if (!result.documentKey) {
        throw new Error("Document key not received from backend.");
      }

      const newDocument = {
        documentKey: result.documentKey,
        filename: result.filename || file.name,
      };

      setDocuments((prev) => [...prev, newDocument]);

      // Automatically select newly uploaded PDF
      setSelectedDocumentKey(result.documentKey);

      // Clear previous chat
      setMessages([]);

      alert(result.message || "PDF uploaded successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };
// Delete PDF
const handleDelete = async (documentKey) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this PDF?"
  );

  if (!confirmDelete) return;

  try {
    const result = await deletePDF(documentKey);

    setDocuments((prev) =>
      prev.filter((doc) => doc.documentKey !== documentKey)
    );

    if (selectedDocumentKey === documentKey) {
      setSelectedDocumentKey("");
      setMessages([]);
    }

    alert(result.message || "PDF deleted successfully!");
  } catch (error) {
    alert(error.message);
  }
};
  // Start a new conversation
  const handleNewChat = () => {
    setCurrentChatId(Date.now().toString());
    setMessages([]);
    setQuestion("");
  };

  // Open an old conversation
  const handleOpenChat = (chat) => {
    setCurrentChatId(chat.id);
    setMessages(chat.messages || []);
    setQuestion("");
  };

  // Ask Question

// Ask Question with Response Timing and Token Estimate
const handleAsk = async (text = question) => {
  if (!text.trim() || loading) return;

  if (!selectedDocumentKey) {
    alert("Please upload and select a PDF first.");
    return;
  }

  const startTime = performance.now();

  setMessages((prev) => [...prev, { role: "user", text }]);
  setQuestion("");
  setLoading(true);

  try {
    const result = await askQuestion(text, selectedDocumentKey);

    const endTime = performance.now();

    // Response time in seconds
    const responseTime = ((endTime - startTime) / 1000).toFixed(2);

    // Rough token estimation (approximately 4 characters = 1 token)
    const inputTokens = Math.ceil(text.length / 4);
    const outputTokens = Math.ceil((result.answer || "").length / 4);
    const totalTokens = inputTokens + outputTokens;

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: result.answer,
        sources: result.sources || [],
        stats: {
          responseTime,
          inputTokens,
          outputTokens,
          totalTokens,
        },
      },
    ]);
  } catch (error) {
    setMessages((prev) => [
      ...prev,
      { role: "assistant", text: error.message },
    ]);
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>Leaf AI</h2>
            <span>INTELLIGENT ASSISTANT</span>
          </div>
        </div>

        <button
          className="new-chat"
          onClick={handleNewChat}
        >
          <span>＋</span> New Conversation
        </button>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>

          <div className="sidebar-item active">
            <span>◈</span> AI Assistant
          </div>

          <label className="sidebar-item upload-label">
            <span>↑</span> Upload Document

            <input
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={handleUpload}
            />
          </label>

          <div className="sidebar-item">
            <span>▤</span> Knowledge Base
          </div>
        </div>

        {/* Multiple Documents List */}
        <div className="sidebar-section">
          <p className="section-label">
            YOUR DOCUMENTS ({documents.length})
          </p>

         {documents.length > 0 ? (
  documents.map((doc) => (
    <div
      key={doc.documentKey}
      className={`document-item ${
        selectedDocumentKey === doc.documentKey ? "selected" : ""
      }`}
    >
      <button
        className="document-select"
        onClick={() => {
          setSelectedDocumentKey(doc.documentKey);
          setMessages([]);
        }}
        title={doc.filename}
      >
        <span>📄</span>
        <span className="document-name">{doc.filename}</span>

        {selectedDocumentKey === doc.documentKey && (
          <span>✓</span>
        )}
      </button>

      <button
        className="delete-document"
        onClick={() => handleDelete(doc.documentKey)}
        title="Delete PDF"
      >
        🗑️
      </button>
    </div>
  ))
) : (
  <p className="empty-document">
    No documents uploaded yet
  </p>
)}

          {uploading && (
            <p className="upload-status">
              Uploading document...
            </p>
          )}
        </div>

        {/* Chat History */}
        <div className="sidebar-section">
          <p className="section-label">RECENT CONVERSATIONS</p>

          {chatHistory.length > 0 ? (
            chatHistory.map((chat) => (
              <button
                key={chat.id}
                className={`sidebar-item history-item ${
                  currentChatId === chat.id ? "active" : ""
                }`}
                onClick={() => handleOpenChat(chat)}
                title={chat.title}
              >
                <span>◷</span>
                <span className="history-title">{chat.title}</span>
              </button>
            ))
          ) : (
            <p className="empty-document">No conversations yet</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="profile-circle">AI</div>
          <div>
            <h4>Mini RAG Assistant</h4>
            <p>Personal Workspace</p>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">
              WORKSPACE / ASSISTANT
            </p>

            <h3>AI Assistant</h3>

            {selectedDocumentKey && (
              <small>
                📄 {
                  documents.find(
                    (doc) => doc.documentKey === selectedDocumentKey
                  )?.filename
                }
              </small>
            )}
          </div>

          <div className="system-status">
            <span className="status-dot"></span>
            System Online
          </div>
        </header>

        <section className="chat-area">

          {messages.length === 0 ? (
            <div className="welcome-section">

              <div className="welcome-icon">✦</div>

              <p className="welcome-tag">
                YOUR KNOWLEDGE, REIMAGINED
              </p>

              <h1>
                Ask anything.
                <br />
                <span>Discover everything.</span>
              </h1>

              <p className="welcome-description">
                Your intelligent document assistant is ready.
                Upload a PDF, select your document and ask
                questions to find answers from it.
              </p>

              <div className="suggestion-grid">

                <button
                  onClick={() =>
                    handleAsk("Summarize the document")
                  }
                >
                  <span>✧</span>
                  <strong>Summarize Document</strong>
                  <small>Get a quick overview</small>
                </button>

                <button
                  onClick={() =>
                    handleAsk("What are the main topics?")
                  }
                >
                  <span>⌕</span>
                  <strong>Find Key Topics</strong>
                  <small>Explore important concepts</small>
                </button>

                <button
                  onClick={() =>
                    handleAsk(
                      "Explain the document in simple language"
                    )
                  }
                >
                  <span>◈</span>
                  <strong>Simple Explanation</strong>
                  <small>Understand complex topics</small>
                </button>

                <button
                  onClick={() =>
                    handleAsk(
                      "Give me important points from the document"
                    )
                  }
                >
                  <span>▤</span>
                  <strong>Important Points</strong>
                  <small>Discover key information</small>
                </button>

              </div>
            </div>
          ) : (
            <div className="messages-container">

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`message-row ${message.role}`}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? "U" : "✦"}
                  </div>

                  <div className="message-content">

                    <p className="message-author">
                      {message.role === "user" ? "You" : "Leaf AI"}
                    </p>

                    <div className="message-bubble">
                      {message.text}
                    </div>
                    {message.stats && (
  <div className="response-stats">
    <span>⏱️ {message.stats.responseTime}s</span>

    <span>
      Input: ~{message.stats.inputTokens} tokens
    </span>

    <span>
      Output: ~{message.stats.outputTokens} tokens
    </span>

    <span>
      Total: ~{message.stats.totalTokens} tokens
    </span>
  </div>
)}

                    {message.sources?.length > 0 && (
                      <div className="sources-box">
                        <strong>📚 Sources</strong>

                        {message.sources.map((source, i) => (
                          <div key={i} className="source-item">
                            {source.source || "Document"}
                            {source.section &&
                              ` • ${source.section}`}
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                </div>
              ))}

              {loading && (
                <div className="loading-message">
                  <span></span>
                  <span></span>
                  <span></span>
                  <p>AI is thinking...</p>
                </div>
              )}

            </div>
          )}

        </section>

        {/* Input Area */}
        <footer className="input-area">

          <div className="input-box">

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                selectedDocumentKey
                  ? "Ask anything about your selected PDF..."
                  : "Upload and select a PDF first..."
              }
              rows="1"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAsk();
                }
              }}
            />

            <button
              className="send-button"
              onClick={() => handleAsk()}
              disabled={
                loading ||
                !question.trim() ||
                !selectedDocumentKey
              }
            >
              ➤
            </button>

          </div>

          <p className="input-note">
            AI can make mistakes. Verify important information.
          </p>

        </footer>

      </main>
    </div>
  );
}

export default App;