const productsRoutes = require("./routes/products");
const categoriesRoutes = require("./routes/categories");
const suppliersRoutes = require("./routes/suppliers");
const salesRoutes = require("./routes/sales");

const express = require("express");
const cors = require("cors");
const db = require("./config/database.js");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/products", productsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/suppliers", suppliersRoutes);
app.use("/api/sales", salesRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to Stocky API!");
});

db.query("SELECT NOW()")
  .then((result) => {
    console.log("PostgreSQL connected successfully!");
    console.log("Database time:", result.rows[0].now);

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Stocky server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed!");
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    console.error("Error detail:", error.detail);
    process.exit(1);
  });

