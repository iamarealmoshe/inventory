import { randomUUID } from "node:crypto";
import { seedProducts } from "../data/seedProducts.js";

let products = seedProducts.map((product) => ({
  ...product,
  _id: randomUUID(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

export function listMemoryProducts() {
  return products;
}

export function updateMemoryProductStock(id, quantity) {
  const index = products.findIndex((product) => product._id === id);

  if (index === -1) {
    return null;
  }

  products[index] = {
    ...products[index],
    quantity,
    updatedAt: new Date().toISOString()
  };

  return products[index];
}
