import React, { useState } from 'react';

export default function Order({
  customerName,
  setCustomerName,
  cart,
  onRemoveFromCart,
  calorieError,
  onClearCart,
  onConfirmOrder,
  orderSuccess,
  isSubmitting
}) {
  // All three always equal the sums over the cart lines and are NOT kept in separate state
  const itemCount = cart.length;
  const totalPrice = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const totalEnergy = cart.reduce((sum, item) => sum + Number(item.energyKcal), 0);

  return (
    <section className="section-container">
      <div className="section-header">
        <h2>Your Order</h2>
        <p className="section-subtitle">
          Manage your items, check total calories, and review your tray.
        </p>
      </div>

      {calorieError && (
        <div className="alert-banner error-banner" role="alert">
          <span className="alert-icon">🚫</span>
          <span>{calorieError}</span>
        </div>
      )}

      {orderSuccess && (
        <div className="alert-banner success-banner" role="alert">
          <span className="alert-icon">✅</span>
          <div>
            <strong>{orderSuccess.message}</strong>
            <div style={{ fontSize: '0.85rem', marginTop: '4px', opacity: 0.9 }}>
              Order ID(s): {orderSuccess.orderIds.join(', ')} • Total Calories: {orderSuccess.totalKcal} kcal • Saved to MongoDB (`campus_canteen.orders`)
            </div>
          </div>
        </div>
      )}

      {/* Customer Name Input and Order For display */}
      <div className="order-customer-box">
        <label htmlFor="customer-name-input" className="input-label">
          Customer Name:
        </label>
        <input
          id="customer-name-input"
          type="text"
          className="text-input"
          placeholder="Enter student or staff name..."
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
        <h3 className="order-for-text">
          Order for: {customerName ? customerName : '<name>'}
        </h3>
      </div>

      {/* Order Metrics Summary - derived from cart */}
      <div className="order-summary-grid">
        <div className="summary-card">
          <span className="summary-title">Item Count</span>
          <span className="summary-value">{itemCount}</span>
        </div>
        <div className="summary-card">
          <span className="summary-title">Total Price</span>
          <span className="summary-value">₹{totalPrice.toFixed(2)}</span>
        </div>
        <div className="summary-card">
          <span className="summary-title">Total Energy</span>
          <span className={`summary-value ${totalEnergy > 800 ? 'text-warning' : ''}`}>
            {totalEnergy} kcal <span className="calorie-limit-note">/ 1000 kcal max</span>
          </span>
        </div>
      </div>

      {/* Cart Lines */}
      <div className="cart-container">
        <h3>Current Tray Items ({itemCount})</h3>
        {cart.length === 0 ? (
          <div className="empty-cart-message">
            <p>Your order is empty. Head over to the Menu to add items!</p>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => (
                <li key={item.cartLineId} className="cart-line-item">
                  <div className="cart-item-details">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-meta">
                      ({item.portionWeight} g) • ₹{Number(item.price).toFixed(2)} • {item.energyKcal} kcal
                    </span>
                  </div>
                  <div className="cart-item-actions">
                    <span className="cart-line-price">₹{Number(item.price).toFixed(2)}</span>
                    <span className="cart-line-energy">{item.energyKcal} kcal</span>
                    <button
                      type="button"
                      className="btn-remove"
                      title="Remove item"
                      onClick={() => onRemoveFromCart(item.cartLineId)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Confirm Order Action Box */}
            <div className="cart-actions-bar">
              <button
                type="button"
                className="btn-clear"
                onClick={onClearCart}
              >
                Clear Tray
              </button>
              <button
                type="button"
                className="btn-confirm-order"
                disabled={isSubmitting || cart.length === 0}
                onClick={onConfirmOrder}
              >
                {isSubmitting ? 'Submitting to Database...' : `Confirm Order (₹${totalPrice.toFixed(2)})`}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
