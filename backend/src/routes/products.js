import express from "express";
import { Product } from "../models/Product.js";
import {
  listMemoryProducts,
  updateMemoryProductStock
} from "../repositories/memoryProducts.js";

const LOW_STOCK_THRESHOLD = 5;

export function createProductRouter({ useMongo }) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const products = useMongo
        ? await Product.find().sort({ name: 1 })
        : listMemoryProducts();

      res.json({
        products,
        lowStockThreshold: LOW_STOCK_THRESHOLD
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id/stock", async (req, res, next) => {
    try {
      const quantity = Number(req.body.quantity);

      if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({
          message: "Quantity must be a whole number of 0 or greater."
        });
      }

      const product = useMongo
        ? await Product.findByIdAndUpdate(
            req.params.id,
            { quantity },
            { new: true, runValidators: true }
          )
        : updateMemoryProductStock(req.params.id, quantity);

      if (!product) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      const warning =
        quantity < LOW_STOCK_THRESHOLD
          ? `Low stock warning: ${product.name} has only ${quantity} item${quantity === 1 ? "" : "s"} left.`
          : null;

      res.json({
        product,
        warning,
        lowStock: quantity < LOW_STOCK_THRESHOLD,
        lowStockThreshold: LOW_STOCK_THRESHOLD
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
