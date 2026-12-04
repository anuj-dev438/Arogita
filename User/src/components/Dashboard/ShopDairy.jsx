import React from 'react';
import { dairyProductsData } from '../../data/dairyData';
import './ShopDairy.css';

const ShopDairy = ({ searchQuery, onAddToCart }) => {
  const filteredProducts = dairyProductsData.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (product) => {
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      alert(`${product.title} added to cart!`);
    }
  };

  return (
    <section className="shop-dairy-section" id="shop">
      <div className="section-header">
        <h2>Shop dairy</h2>
        <p>Milk in 500 ml and 1 litre pouches, plus everyday dairy favourites.</p>
      </div>

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <div className="product-img-box">
              <img src={product.image} alt={product.title} />
            </div>
            <div className="product-info">
              <h3>{product.title}</h3>
              <p className="p-sub">{product.subtitle}</p>
              <p className="p-desc">{product.description}</p>
            </div>
            <div className="product-footer">
              <span className="view-details-link">View details</span>
              <button 
                className="add-to-cart-btn" 
                onClick={() => handleAdd(product)}
              >
                Add to cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ShopDairy;