
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const db = require("./config/database.js");
const { requireAuth } = require("./middleware/requireAuth");

const authRoutes = require("./routes/auth");
const productsRoutes = require("./routes/products");
const categoriesRoutes = require("./routes/categories");
const suppliersRoutes = require("./routes/suppliers");
const salesRoutes = require("./routes/sales");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error(
    "JWT_SECRET must be set to a  random secret of at least 32 characters."
  );
}

const app = express();

app.use((req, res, next) => {
  console.log("STOCKY CORS CHECK - NEW VERSION");
  next();
});

const allowedOrigins = [
  "https://stocky-frontend-ojgz.onrender.com",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Stocky-Request",
  ],
};

app.use(cors(corsOptions));

// Handle JSON and cookies
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Verify API requests (excluding OPTIONS preflight)
app.use("/api", (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  if (req.get("X-Stocky-Request") !== "1") {
    return res.status(403).json({
      message: "Request could not be verified.",
    });
  }

  next();
});

// Health check
app.get("/", (_req, res) => {
  res.send("Welcome to Stocky API!");
});

// Authentication
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/products", requireAuth, productsRoutes);
app.use("/api/categories", requireAuth, categoriesRoutes);
app.use("/api/suppliers", requireAuth, suppliersRoutes);
app.use("/api/sales", requireAuth, salesRoutes);

// Error handler
app.use((error, _req, res, _next) => {
  console.error("Server error:", error.message);

  res.status(500).json({
    message: "An unexpected server error occurred.",
  });
});

// Start server after database connection
db.query("SELECT NOW()")
  .then((result) => {
    console.log("PostgreSQL connected successfully!");
    console.log("Database time:", result.rows[0].now);

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Stocky server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
