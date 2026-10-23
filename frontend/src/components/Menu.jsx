import React from 'react';

export default function Menu({ menuItems, onAddToCart, calorieError }) {
  return (
    <section className="section-container">
      <div className="section-header">
        <h2>Canteen Menu</h2>
        <p className="section-subtitle">
          Browse items, check nutritional values, and add available dishes to your order.
        </p>
      </div>

      {calorieError && (
        <div className="alert-banner warning-banner" role="alert">
          <span className="alert-icon">⚠️</span>
          <span>{calorieError}</span>
        </div>
      )}

      <div className="menu-grid">
        {menuItems.map((item) => {
          // Portion weight is weightG, or 100 when weightG is absent
          const portionWeight = item.weightG !== undefined && item.weightG !== null ? item.weightG : 100;
          
          // Energy (kcal) = calories per 100 g * portion weight / 100, rounded to nearest whole number
          const energyKcal = Math.round((item.caloriesPer100g * portionWeight) / 100);

          return (
            <div key={item.id} className={`menu-card ${!item.available ? 'card-unavailable' : ''}`}>
              <div className="card-top">
                <span className={`category-tag tag-${item.category}`}>
                  {item.category}
                </span>
                <span className={`availability-badge ${item.available ? 'badge-available' : 'badge-unavailable'}`}>
                  {item.available ? 'Available' : 'Not Available'}
                </span>
              </div>

              <div className="card-body">
                <h3 className="item-name">{item.name}</h3>
                <div className="item-price">₹{Number(item.price).toFixed(2)}</div>

                <div className="item-metrics">
                  <div className="metric-box">
                    <span className="metric-label">Portion Weight</span>
                    <span className="metric-val">{portionWeight} g</span>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Energy</span>
                    <span className="metric-val">{energyKcal} kcal</span>
                  </div>
                </div>
              </div>

              <div className="card-footer">
                <button
                  type="button"
                  className={`btn-add ${item.available ? 'btn-primary' : 'btn-disabled'}`}
                  disabled={!item.available}
                  onClick={() => onAddToCart({ ...item, portionWeight, energyKcal })}
                >
                  {item.available ? '+ Add to Order' : 'Out of Stock'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
