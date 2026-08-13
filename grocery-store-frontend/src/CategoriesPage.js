import { useState, useEffect } from 'react';

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);

  function loadCategories() {
    fetch('http://127.0.0.1:8000/categories/')
      .then((response) => response.json())
      .then((data) => setCategories(data));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();

    const categoryData = { name: name };

    if (editingId) {
      fetch(`http://127.0.0.1:8000/categories/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData),
      }).then(() => {
        resetForm();
        loadCategories();
      });
    } else {
      fetch('http://127.0.0.1:8000/categories/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData),
      }).then(() => {
        resetForm();
        loadCategories();
      });
    }
  }

  function resetForm() {
    setName('');
    setEditingId(null);
  }

  function handleEdit(category) {
    setName(category.name);
    setEditingId(category.id);
  }

  function handleDelete(id) {
    fetch(`http://127.0.0.1:8000/categories/${id}`, {
      method: 'DELETE',
    }).then(() => {
      loadCategories();
    });
  }

  return (
    <div>
      <h1>Categories</h1>

      <div className="stats">
        <div className="stat-card">
          <p className="stat-label">Total Categories</p>
          <p className="stat-number">{categories.length}</p>
        </div>
      </div>

      <form className="add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit">{editingId ? 'Update Category' : 'Add Category'}</button>
        {editingId && (
          <button type="button" onClick={resetForm}>Cancel</button>
        )}
      </form>

      <table className="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.id}>
              <td>{category.id}</td>
              <td>{category.name}</td>
              <td>
                <button onClick={() => handleEdit(category)}>Edit</button>
                <button onClick={() => handleDelete(category.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CategoriesPage;
