import React, { useState, useEffect, useCallback, useRef } from "react";

function ColdStoragePage() {
  const [fridges, setFridges] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFridgeName, setNewFridgeName] = useState("");
  const [newFridgeThreshold, setNewFridgeThreshold] = useState("");
  const [readingInputs, setReadingInputs] = useState({});
  const [productsByFridge, setProductsByFridge] = useState({});
  const [autoSimulate, setAutoSimulate] = useState(false);
  const [manageOpen, setManageOpen] = useState({});
  const [selectedProductToAdd, setSelectedProductToAdd] = useState({});
  const [selectedCategoryToAssign, setSelectedCategoryToAssign] = useState({});
  const [toasts, setToasts] = useState([]);

  const fridgesRef = useRef([]);
  const knownAlertIds = useRef(new Set());
  const isFirstAlertFetch = useRef(true);

  const fetchFridges = useCallback(async () => {
    const res = await fetch("http://127.0.0.1:8000/fridges/");
    const data = await res.json();
    setFridges(data);
    fridgesRef.current = data;
  }, []);

  const fetchAlerts = useCallback(async () => {
    const res = await fetch("http://127.0.0.1:8000/alerts/");
    const data = await res.json();
    setAlerts(data);

    if (isFirstAlertFetch.current) {
      data.forEach((a) => knownAlertIds.current.add(a.id));
      isFirstAlertFetch.current = false;
      return;
    }

    const newOnes = data.filter((a) => !knownAlertIds.current.has(a.id) && !a.resolved);
    newOnes.forEach((alert) => {
      knownAlertIds.current.add(alert.id);
      const toastId = `${alert.id}-${Date.now()}`;
      setToasts((prev) => [...prev, { id: toastId, message: alert.message, fridgeName: alert.fridge_name }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toastId));
      }, 6000);
    });
    data.forEach((a) => knownAlertIds.current.add(a.id));
  }, []);

  const fetchFridgeProducts = useCallback(async (fridgeList) => {
    const entries = await Promise.all(
      fridgeList.map(async (f) => {
        const res = await fetch(`http://127.0.0.1:8000/fridges/${f.id}/products`);
        const data = await res.json();
        return [f.id, data];
      })
    );
    setProductsByFridge(Object.fromEntries(entries));
  }, []);

  const fetchAllProducts = useCallback(async () => {
    const res = await fetch("http://127.0.0.1:8000/products/");
    const data = await res.json();
    setAllProducts(data);
  }, []);

  const fetchCategories = useCallback(async () => {
    const res = await fetch("http://127.0.0.1:8000/categories/");
    const data = await res.json();
    setCategories(data);
  }, []);

  useEffect(() => {
    fetchFridges();
    fetchAlerts();
    fetchAllProducts();
    fetchCategories();
  }, [fetchFridges, fetchAlerts, fetchAllProducts, fetchCategories]);

  useEffect(() => {
    if (fridges.length > 0) {
      fetchFridgeProducts(fridges);
    }
  }, [fridges, fetchFridgeProducts]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchFridges();
      fetchAlerts();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchFridges, fetchAlerts]);

  const pushSimulatedReading = useCallback(async (fridge) => {
    const isSpike = Math.random() < 0.25;
    const temp = isSpike
      ? fridge.temp_threshold + 1 + Math.random() * 3
      : fridge.temp_threshold - 3 + Math.random() * 2;
    const humidity = 45 + Math.random() * 20;

    await fetch(`http://127.0.0.1:8000/fridges/${fridge.id}/reading`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_temp: parseFloat(temp.toFixed(1)),
        current_humidity: parseFloat(humidity.toFixed(1)),
      }),
    });
  }, []);

  useEffect(() => {
    if (!autoSimulate) return;

    const interval = setInterval(async () => {
      const current = fridgesRef.current;
      if (current.length === 0) return;
      await Promise.all(current.map((f) => pushSimulatedReading(f)));
      fetchFridges();
      fetchAlerts();
    }, 4000);

    return () => clearInterval(interval);
  }, [autoSimulate, pushSimulatedReading, fetchFridges, fetchAlerts]);

  const handleAddFridge = async (e) => {
    e.preventDefault();
    await fetch("http://127.0.0.1:8000/fridges/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newFridgeName,
        temp_threshold: parseFloat(newFridgeThreshold),
      }),
    });
    setNewFridgeName("");
    setNewFridgeThreshold("");
    setShowAddForm(false);
    fetchFridges();
  };

  const handleReadingChange = (fridgeId, value) => {
    setReadingInputs((prev) => ({ ...prev, [fridgeId]: value }));
  };

  const handlePushReading = async (fridgeId) => {
    const temp = parseFloat(readingInputs[fridgeId]);
    if (isNaN(temp)) return;
    await fetch(`http://127.0.0.1:8000/fridges/${fridgeId}/reading`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_temp: temp,
        current_humidity: 55,
      }),
    });
    setReadingInputs((prev) => ({ ...prev, [fridgeId]: "" }));
    fetchFridges();
    fetchAlerts();
  };

  const toggleManage = (fridgeId) => {
    setManageOpen((prev) => ({ ...prev, [fridgeId]: !prev[fridgeId] }));
  };

  const handleAssignProduct = async (fridgeId) => {
    const productId = selectedProductToAdd[fridgeId];
    if (!productId) return;
    await fetch(`http://127.0.0.1:8000/fridges/${fridgeId}/assign-product`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: parseInt(productId) }),
    });
    setSelectedProductToAdd((prev) => ({ ...prev, [fridgeId]: "" }));
    fetchAllProducts();
    fetchFridgeProducts(fridgesRef.current);
  };

  const handleAssignCategory = async (fridgeId) => {
    const categoryId = selectedCategoryToAssign[fridgeId];
    if (!categoryId) return;
    await fetch(`http://127.0.0.1:8000/fridges/${fridgeId}/assign-category`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category_id: parseInt(categoryId) }),
    });
    setSelectedCategoryToAssign((prev) => ({ ...prev, [fridgeId]: "" }));
    fetchAllProducts();
    fetchFridgeProducts(fridgesRef.current);
  };

  const unitsMonitored = fridges.length;
  const activeBreaches = fridges.filter((f) => f.status === "breach").length;
  const openAlerts = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="page cold-storage-page">
      <div className="toast-stack">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast toast-danger">
            <span className="pulse-dot pulse-dot-danger"></span>
            <div>
              <p className="toast-title">Breach: {toast.fridgeName}</p>
              <p className="toast-message">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      <h1>Cold Storage</h1>

      <div className="stats">
        <div className="stat-card">
          <p className="stat-label">Units Monitored</p>
          <p className="stat-number">{unitsMonitored}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Active Breaches</p>
          <p className="stat-number stat-number-danger">{activeBreaches}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Open Alerts</p>
          <p className="stat-number">{openAlerts}</p>
        </div>
        <div className="stat-card stat-card-with-action">
          <div>
            <p className="stat-label">
              <span className={`pulse-dot ${autoSimulate ? "pulse-dot-ok" : "pulse-dot-idle"}`}></span>
              Live Simulation
            </p>
            <p className="stat-number">{autoSimulate ? "ON" : "OFF"}</p>
          </div>
          <button
            className="btn-add-product"
            style={autoSimulate ? { background: "var(--brick)" } : undefined}
            onClick={() => setAutoSimulate(!autoSimulate)}
          >
            {autoSimulate ? "Stop Simulation" : "Start Simulation"}
          </button>
        </div>
      </div>

      <div className="add-form" style={{ marginBottom: 24 }}>
        <button className="btn-add-product" onClick={() => setShowAddForm(!showAddForm)}>
          + Add Fridge
        </button>
      </div>

      {showAddForm && (
        <form className="add-form" onSubmit={handleAddFridge}>
          <input
            type="text"
            placeholder="Unit name (e.g. Dairy Fridge)"
            value={newFridgeName}
            onChange={(e) => setNewFridgeName(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.1"
            placeholder="Threshold °C"
            value={newFridgeThreshold}
            onChange={(e) => setNewFridgeThreshold(e.target.value)}
            required
          />
          <button type="submit" className="btn-add-product">Save Unit</button>
        </form>
      )}

      <div className="fridge-grid">
        {fridges.map((fridge) => {
          const isBreach = fridge.status === "breach";
          const atRiskProducts = productsByFridge[fridge.id] || [];
          const unassignedProducts = allProducts.filter((p) => !p.fridge_id);
          const isManaging = manageOpen[fridge.id];

          return (
            <div key={fridge.id} className={`fridge-card ${isBreach ? "fridge-card-breach" : ""}`}>
              <div className="fridge-card-header">
                <span className="aisle-badge">{String(fridge.id).padStart(2, "0")}</span>
                <h3>{fridge.name}</h3>
                <span className={`status-badge ${isBreach ? "status-badge-danger" : "status-badge-ok"}`}>
                  <span className={`pulse-dot ${isBreach ? "pulse-dot-danger" : "pulse-dot-ok"}`}></span>
                  {isBreach ? "BREACH" : "OK"}
                </span>
              </div>

              <div className="fridge-card-readings">
                <div>
                  <span className="reading-label">Temp</span>
                  <span className="reading-value">{fridge.current_temp}°C</span>
                </div>
                <div>
                  <span className="reading-label">Threshold</span>
                  <span className="reading-value">{fridge.temp_threshold}°C</span>
                </div>
                <div>
                  <span className="reading-label">Humidity</span>
                  <span className="reading-value">{fridge.current_humidity}%</span>
                </div>
              </div>

              {atRiskProducts.length > 0 && (
                <div className={`fridge-card-impact ${isBreach ? "fridge-card-impact-active" : ""}`}>
                  <span className="reading-label">
                    {isBreach ? "⚠ Impact Assessment" : "Assigned Products"}
                  </span>

                  {isBreach && (
                    <div className="impact-summary">
                      <div>
                        <span className="impact-number">{atRiskProducts.length}</span>
                        <span className="impact-caption">
                          product{atRiskProducts.length !== 1 ? "s" : ""} affected
                        </span>
                      </div>
                      <div>
                        <span className="impact-number">
                          {atRiskProducts.reduce((sum, p) => sum + p.stock, 0)}
                        </span>
                        <span className="impact-caption">units at risk</span>
                      </div>
                      <div>
                        <span className="impact-number impact-number-danger">
                          ₹{atRiskProducts
                            .reduce((sum, p) => sum + p.price * p.stock, 0)
                            .toFixed(0)}
                        </span>
                        <span className="impact-caption">value exposed</span>
                      </div>
                    </div>
                  )}

                  <ul>
                    {atRiskProducts.map((p) => (
                      <li key={p.id}>
                        {p.name}
                        {isBreach && (
                          <span className="impact-line-value">
                            {p.stock} units · ₹{(p.price * p.stock).toFixed(0)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button className="btn-manage-toggle" onClick={() => toggleManage(fridge.id)}>
                {isManaging ? "− Manage Products" : "+ Manage Products"}
              </button>

              {isManaging && (
                <div className="manage-panel">
                  <div className="manage-row">
                    <select
                      value={selectedProductToAdd[fridge.id] || ""}
                      onChange={(e) =>
                        setSelectedProductToAdd((prev) => ({ ...prev, [fridge.id]: e.target.value }))
                      }
                    >
                      <option value="">Add a product…</option>
                      {unassignedProducts.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                    <button className="btn-add-product" onClick={() => handleAssignProduct(fridge.id)}>
                      Add
                    </button>
                  </div>

                  <div className="manage-row">
                    <select
                      value={selectedCategoryToAssign[fridge.id] || ""}
                      onChange={(e) =>
                        setSelectedCategoryToAssign((prev) => ({ ...prev, [fridge.id]: e.target.value }))
                      }
                    >
                      <option value="">Fetch entire category…</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <button className="btn-add-product" onClick={() => handleAssignCategory(fridge.id)}>
                      Fetch
                    </button>
                  </div>
                </div>
              )}

              <div className="fridge-card-simulate">
                <input
                  type="number"
                  step="0.1"
                  placeholder="Simulate temp °C"
                  value={readingInputs[fridge.id] || ""}
                  onChange={(e) => handleReadingChange(fridge.id, e.target.value)}
                />
                <button className="btn-add-product" onClick={() => handlePushReading(fridge.id)}>
                  Push Reading
                </button>
              </div>

              <div className="fridge-card-updated">
                Last sync: {new Date(fridge.last_updated).toLocaleTimeString()}
              </div>
            </div>
          );
        })}
      </div>

      <h2>Alert History</h2>
      <table>
        <thead>
          <tr>
            <th>Unit</th>
            <th>Message</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Created</th>
            <th>Resolved</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id}>
              <td>{alert.fridge_name}</td>
              <td>{alert.message}</td>
              <td>{alert.severity}</td>
              <td>
                <span className={`status-badge ${alert.resolved ? "status-badge-ok" : "status-badge-danger"}`}>
                  {alert.resolved ? "Resolved" : "Open"}
                </span>
              </td>
              <td>{new Date(alert.created_at).toLocaleString()}</td>
              <td>{alert.resolved_at ? new Date(alert.resolved_at).toLocaleString() : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ColdStoragePage;
