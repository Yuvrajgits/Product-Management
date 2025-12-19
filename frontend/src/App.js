import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/products');
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'price' || name === 'quantity' ? parseFloat(value) : value
    });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.description || !formData.price || !formData.quantity) {
      alert('Please fill all fields');
      return;
    }
    try {
      await axios.post('/products', formData);
      setFormData({ name: '', description: '', price: '', quantity: '' });
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateProduct = async (id) => {
    if (!formData.name || !formData.description || !formData.price || !formData.quantity) {
      alert('Please fill all fields');
      return;
    }
    try {
      await axios.put(`/products/${id}`, formData);
      setEditingId(null);
      setFormData({ name: '', description: '', price: '', quantity: '' });
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/products/${id}`);
        fetchProducts();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', price: '', quantity: '' });
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="App">
      <h1>🛍️ Product Store</h1>
      <p className="subtitle">This project is a lightweight tracking and management app — designed to help you track, manage and organize products.</p>
      
      <div className="container">
        <div className="form-section">
          <h2>{editingId ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
          <form onSubmit={editingId ? (e) => { e.preventDefault(); handleUpdateProduct(editingId); } : handleAddProduct}>
            <input
              type="text"
              name="name"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <textarea
              name="description"
              placeholder="Product Description"
              value={formData.description}
              onChange={handleInputChange}
              required
            />
            <input
              type="number"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleInputChange}
              step="0.01"
              required
            />
            <input
              type="number"
              name="quantity"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              required
            />
            <div className="form-buttons">
              <button type="submit" className="btn-submit">
                {editingId ? '💾 Update Product' : '✅ Add Product'}
              </button>
              {editingId && (
                <button type="button" className="btn-cancel" onClick={handleCancel}>
                  ❌ Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="products-section">
          <h2>📦 Products ({products.length})</h2>
          <div className="products">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-header">
                  <h3>{product.name}</h3>
                  <span className="product-id">#{product.id}</span>
                </div>
                <p className="description">{product.description}</p>
                <div className="product-details">
                  <p><strong>💰 Price:</strong> ${product.price.toFixed(2)}</p>
                  <p><strong>📊 Qty:</strong> {product.quantity}</p>
                </div>
                <div className="product-actions">
                  <button
                    className="btn-edit"
                    onClick={() => handleEditClick(product)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteProduct(product.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
