import { useState, useEffect } from 'react';

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stock, setStock] = useState('');

  function loadProducts() {
    fetch('http://127.0.0.1:8000/products/')
      .then((response) => response.json())
      .then((data) => setProducts(data));
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function resetForm() {
    setName('');
    setPrice('');
    setCategoryId('');
    setStock('');
    setShowAddForm(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const productData = {
      name: name,
      price: parseFloat(price),
      category_id: parseInt(categoryId),
      stock: parseInt(stock) || 0,
    };

    fetch('http://127.0.0.1:8000/products/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    }).then(() => {
      resetForm();
      loadProducts();
    });
  }

  return (
    <div>
      <h1>Products</h1>

      <div className="stats">
        <div className="stat-card stat-card-with-action">
          <div>
            <p className="stat-label">Total Products</p>
            <p className="stat-number">{products.length}</p>
          </div>
          <button
            className={showAddForm ? 'btn-add-product btn-cancel' : 'btn-add-product'}
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '✕ Cancel' : '+ Add Product'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form className="add-form" onSubmit={handleSubmit}>
          <input type="text" placeholder="Product name" value={name}
            onChange={(e) => setName(e.target.value)} required />
          <input type="number" placeholder="Price" value={price}
            onChange={(e) => setPrice(e.target.value)} required />
          <input type="number" placeholder="Category ID" value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)} required />
          <input type="number" placeholder="Initial stock" value={stock}
            onChange={(e) => setStock(e.target.value)} />
          <button type="submit">Save Product</button>
        </form>
      )}

      <table className="product-table">
        <thead>
          <tr><th>Name</th><th>Price</th><th>Category ID</th><th>Stock</th></tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>₹{product.price}</td>
              <td>{product.category_id}</td>
              <td>{product.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProductsPage;
