# Simple Inventory Manager

A MERN-style inventory manager with a product list, low-stock visual flags, and a PATCH endpoint for stock quantity updates.

## Run Locally

```bash
npm install
npm run install:all
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000

## MongoDB

Set `MONGO_URI` in `backend/.env` to use MongoDB. If no MongoDB URI is provided, the API runs with seeded in-memory products so the project works immediately.

```bash
MONGO_URI=mongodb://127.0.0.1:27017/simple_inventory
PORT=5000
```

## API

### Get Products

```http
GET /api/products
```

### Update Stock Quantity

```http
PATCH /api/products/:id/stock
Content-Type: application/json

{
  "quantity": 4
}
```

Returns a warning when the updated quantity is less than 5.

# inventory
