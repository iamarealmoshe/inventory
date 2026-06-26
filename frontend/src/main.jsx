import React from "react";
import ReactDOM from "react-dom/client";
import { AlertTriangle, Boxes, CheckCircle2, Package, RefreshCw, Save } from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [products, setProducts] = React.useState([]);
  const [draftQuantities, setDraftQuantities] = React.useState({});
  const [lowStockThreshold, setLowStockThreshold] = React.useState(5);
  const [status, setStatus] = React.useState({ type: "idle", text: "" });
  const [loading, setLoading] = React.useState(true);
  const [savingId, setSavingId] = React.useState(null);

  const loadProducts = React.useCallback(async () => {
    setLoading(true);
    setStatus({ type: "idle", text: "" });

    try {
      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load products.");
      }

      setProducts(data.products);
      setLowStockThreshold(data.lowStockThreshold);
      setDraftQuantities(
        Object.fromEntries(data.products.map((product) => [product._id, product.quantity]))
      );
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function updateStock(product) {
    const quantity = Number(draftQuantities[product._id]);
    setSavingId(product._id);
    setStatus({ type: "idle", text: "" });

    try {
      const response = await fetch(`${API_URL}/api/products/${product._id}/stock`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ quantity })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update stock.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((item) => (item._id === product._id ? data.product : item))
      );

      setStatus({
        type: data.warning ? "warning" : "success",
        text: data.warning || `${data.product.name} stock updated to ${data.product.quantity}.`
      });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setSavingId(null);
    }
  }

  const totalProducts = products.length;
  const lowStockCount = products.filter((product) => product.quantity < lowStockThreshold).length;
  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);

  return (
    <main className="app-shell">
      <section className="topbar" aria-label="Inventory summary">
        <div>
          <p className="eyebrow">Inventory</p>
          <h1>Simple Inventory Manager</h1>
        </div>
        <button className="icon-button labeled" type="button" onClick={loadProducts} disabled={loading}>
          <RefreshCw size={18} aria-hidden="true" />
          Refresh
        </button>
      </section>

      <section className="metrics" aria-label="Stock metrics">
        <Metric icon={<Package size={20} />} label="Products" value={totalProducts} />
        <Metric icon={<Boxes size={20} />} label="Units" value={totalUnits} />
        <Metric icon={<AlertTriangle size={20} />} label="Low stock" value={lowStockCount} tone="warning" />
      </section>

      {status.text && (
        <div className={`notice ${status.type}`} role="status">
          {status.type === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <span>{status.text}</span>
        </div>
      )}

      <section className="inventory-panel">
        <div className="panel-header">
          <div>
            <h2>Product List</h2>
            <p>Items below {lowStockThreshold} units are flagged for restock.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-cell">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const isLowStock = product.quantity < lowStockThreshold;

                  return (
                    <tr key={product._id} className={isLowStock ? "low-stock-row" : ""}>
                      <td>
                        <strong>{product.name}</strong>
                      </td>
                      <td>{product.sku}</td>
                      <td>{product.category}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>
                        <input
                          aria-label={`Stock quantity for ${product.name}`}
                          min="0"
                          type="number"
                          value={draftQuantities[product._id] ?? product.quantity}
                          onChange={(event) =>
                            setDraftQuantities((current) => ({
                              ...current,
                              [product._id]: event.target.value
                            }))
                          }
                        />
                      </td>
                      <td>
                        <span className={`status-pill ${isLowStock ? "danger" : "ok"}`}>
                          {isLowStock ? "Low stock" : "In stock"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="icon-button"
                          type="button"
                          onClick={() => updateStock(product)}
                          disabled={savingId === product._id}
                          title={`Save stock for ${product.name}`}
                        >
                          <Save size={17} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Metric({ icon, label, value, tone = "default" }) {
  return (
    <div className={`metric ${tone}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
