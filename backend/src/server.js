import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { connectDatabase } from "./services/database.js";
import { createProductRouter } from "./routes/products.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const useMongo = await connectDatabase();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    database: useMongo ? "mongodb" : "memory"
  });
});

app.use("/api/products", createProductRouter({ useMongo }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: "Something went wrong."
  });
});

app.listen(port, () => {
  console.log(`Inventory API listening on http://localhost:${port}`);
});
