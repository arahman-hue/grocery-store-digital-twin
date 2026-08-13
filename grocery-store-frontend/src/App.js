import './App.css';
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ProductsPage from './ProductsPage';
import CategoriesPage from './CategoriesPage';
import EmployeesPage from './EmployeesPage';
import InventoryPage from './InventoryPage';
import ColdStoragePage from './ColdStoragePage';
import LoginPage from './LoginPage';

function App() {
  const [token, setToken] = useState(localStorage.getItem('access_token'));

  function handleLogin(newToken) {
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem('access_token');
    setToken(null);
  }

  if (!token) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="app">
        <aside className="sidebar">
          <h2>Grocery Co.</h2>
          <p className="brand-tag">Store Operations</p>
          <nav>
            <ul>
              <li>
                <Link to="/"><span className="aisle-badge">01</span> Products</Link>
              </li>
              <li>
                <Link to="/categories"><span className="aisle-badge">02</span> Categories</Link>
              </li>
              <li>
                <Link to="/employees"><span className="aisle-badge">03</span> Employees</Link>
              </li>
              <li>
                <Link to="/inventory"><span className="aisle-badge">04</span> Inventory</Link>
              </li>
              <li>
                <Link to="/cold-storage"><span className="aisle-badge">05</span> Cold Storage</Link>
              </li>
            </ul>
          </nav>
          <div className="sidebar-footer">
            <button className="logout-button" onClick={handleLogout}>Log Out</button>
          </div>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<ProductsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/cold-storage" element={<ColdStoragePage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App
