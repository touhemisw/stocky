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
  throw new Error("JWT_SECRET must be set to a random secret of at least 32 characters.");
}

const app = express();

const cors = require("cors");

const allowedOrigins = [
  "https://stocky-frontend-ojgz.onrender.com",
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", (req, res, next) => {
  if (req.get("X-Stocky-Request") !== "1") {
    return res.status(403).json({ message: "Request could not be verified." });
  }
  next();
});

app.get("/", (_req, res) => res.send("Welcome to Stocky API!"));
app.use("/api/auth", authRoutes);
app.use("/api/products", requireAuth, productsRoutes);
app.use("/api/categories", requireAuth, categoriesRoutes);
app.use("/api/suppliers", requireAuth, suppliersRoutes);
app.use("/api/sales", requireAuth, salesRoutes);

app.use((error, _req, res, _next) => {
  console.error("Server error:", error.message);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

db.query("SELECT NOW()")
  .then((result) => {
    console.log("PostgreSQL connected successfully!");
    console.log("Database time:", result.rows[0].now);
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Stocky server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
