import { useState, useEffect } from 'react';

function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [saleProductId, setSaleProductId] = useState('');
  const [saleQty, setSaleQty] = useState('');
  const [error, setError] = useState('');
  const [restockingId, setRestockingId] = useState(null);
  const [restockQty, setRestockQty] = useState('');

  function loadProducts() {
    fetch('http://127.0.0.1:8000/products/')
      .then((response) => response.json())
      .then((data) => setProducts(data));
  }

  function loadSales() {
    fetch('http://127.0.0.1:8000/sales/')
      .then((response) => response.json())
      .then((data) => setSales(data));
  }

  useEffect(() => {
    loadProducts();
    loadSales();
  }, []);

  function handleLogSale(event) {
    event.preventDefault();
    setError('');

    const saleData = {
      product_id: parseInt(saleProductId),
      quantity: parseInt(saleQty),
    };

    fetch('http://127.0.0.1:8000/sales/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData),
    })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((body) => {
            throw new Error(body.detail || 'Could not log sale');
          });
        }
        return response.json();
      })
      .then(() => {
        setSaleProductId('');
        setSaleQty('');
        loadProducts();
        loadSales();
      })
      .catch((err) => setError(err.message));
  }

  function openRestock(productId) {
    setRestockingId(productId);
    setRestockQty('');
    setError('');
  }

  function cancelRestock() {
    setRestockingId(null);
    setRestockQty('');
  }

  function handleRestock(event, productId) {
    event.preventDefault();
    setError('');

    fetch(`http://127.0.0.1:8000/products/${productId}/restock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: parseInt(restockQty) }),
    })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((body) => {
            throw new Error(body.detail || 'Could not restock');
          });
        }
        return response.json();
      })
      .then(() => {
        setRestockingId(null);
        setRestockQty('');
        loadProducts();
      })
      .catch((err) => setError(err.message));
  }

  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const totalStockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);

  return (
    <div>
      <h1>Inventory</h1>

      <div className="stats">
        <div className="stat-card">
          <p className="stat-label">Products Tracked</p>
          <p className="stat-number">{products.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Stock Value</p>
          <p className="stat-number">₹{totalStockValue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Low Stock</p>
          <p className="stat-number">{lowStockCount}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Revenue Logged</p>
          <p className="stat-number">₹{totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      <form className="add-form" onSubmit={handleLogSale}>
        <select
          value={saleProductId}
          onChange={(e) => setSaleProductId(e.target.value)}
          required
        >
          <option value="" disabled>Select product</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.stock} in stock)
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Quantity sold"
          value={saleQty}
          min="1"
          onChange={(e) => setSaleQty(e.target.value)}
          required
        />
        <button type="submit">Log Sale</button>
      </form>

      {error && <p className="login-error">{error}</p>}

      <table className="product-table">
        <thead>
          <tr><th>Name</th><th>Price</th><th>Stock</th><th>Status</th></tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const low = product.stock <= 10;
            const isRestocking = restockingId === product.id;
            return (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>
                  {isRestocking ? (
                    <form
                      className="restock-form"
                      onSubmit={(e) => handleRestock(e, product.id)}
                    >
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={restockQty}
                        onChange={(e) => setRestockQty(e.target.value)}
                        autoFocus
                        required
                      />
                      <button type="submit">Add</button>
                      <button type="button" onClick={cancelRestock}>Cancel</button>
                    </form>
                  ) : (
                    <span
                      className={low ? "badge-low-stock badge-clickable" : "badge-ok-stock badge-clickable"}
                      onClick={() => openRestock(product.id)}
                    >
                      {low ? "Reorder" : "Restock"}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 className="section-heading">Sales Log</h2>
      <div className="receipt-tape">
        {sales.length === 0 ? (
          <p>No sales logged yet.</p>
        ) : (
          sales.map((sale) => (
            <div key={sale.id} className="receipt-row">
              <span>{sale.product_name} × {sale.quantity}</span>
              <span>₹{sale.total.toFixed(2)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default InventoryPage;
