import mongoose from "mongoose";
import { seedProducts } from "../data/seedProducts.js";
import { Product } from "../models/Product.js";

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.log("No MONGO_URI provided. Running API with in-memory product data.");
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    await seedDatabase();
    console.log("Connected to MongoDB.");
    return true;
  } catch (error) {
    console.warn("MongoDB connection failed. Falling back to in-memory product data.");
    console.warn(error.message);
    return false;
  }
}

async function seedDatabase() {
  const productCount = await Product.countDocuments();

  if (productCount === 0) {
    await Product.insertMany(seedProducts);
  }
}
