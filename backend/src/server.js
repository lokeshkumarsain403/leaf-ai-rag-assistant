const retrievalRoutes = require("./routes/retrievalRoutes");
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const supabase = require("./config/supabase");
const documentRoutes = require("./routes/documentRoutes");



const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
  console.log("REQUEST RECEIVED:", req.method, req.url);
  next();
});

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Mini RAG API is running!"
  });
});

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "Backend Connected Successfully",
    project: "Mini RAG AI Assistant"
  });
});
// Supabase Connection Test
app.get("/api/test-db", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("documents")
            .select("id")
            .limit(1);

        if (error) {
            throw error;
        }

        res.json({
            success: true,
            message: "Supabase Connected Successfully!",
            database: "mini-rag-app"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database Connection Failed",
            error: error.message
        });
    }
});
app.use("/api/documents", documentRoutes);
app.use("/api", retrievalRoutes);
// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});