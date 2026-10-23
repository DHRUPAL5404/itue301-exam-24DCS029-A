import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Menu from './components/Menu';
import Order from './components/Order';
import Specials from './components/Specials';
import './App.css';

// Initial menu items representing canteen offerings
const INITIAL_MENU_ITEMS = [
  {
    id: 'm1',
    name: 'Samosa',
    category: 'snack',
    price: 20.0,
    available: true,
    caloriesPer100g: 260,
    weightG: 100
  },
  {
    id: 'm2',
    name: 'Masala Chai',
    category: 'drink',
    price: 15.0,
    available: true,
    caloriesPer100g: 50,
    weightG: 150
  },
  {
    id: 'm3',
    name: 'Veg Thali',
    category: 'meal',
    price: 120.0,
    available: true,
    caloriesPer100g: 150,
    weightG: 350
  },
  {
    id: 'm4',
    name: 'Cold Coffee',
    category: 'drink',
    price: 40.0,
    available: true,
    caloriesPer100g: 70,
    weightG: 200
  },
  {
    id: 'm5',
    name: 'Paneer Pakoda',
    category: 'snack',
    price: 60.0,
    available: false, // tests availability flag
    caloriesPer100g: 280,
    weightG: 120
  },
  {
    id: 'm6',
    name: 'Fresh Lime Soda',
    category: 'drink',
    price: 25.0,
    available: true,
    caloriesPer100g: 30
    // weightG absent to test default fallback of 100 g
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems] = useState(INITIAL_MENU_ITEMS);
  const [customerName, setCustomerName] = useState('');
  const [cart, setCart] = useState([]);
  const [calorieError, setCalorieError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add item to cart with calorie limit check (Max 1000 kcal)
  const handleAddToCart = (item) => {
    // Only available items can be added
    if (!item.available) {
      return;
    }

    const currentTotalEnergy = cart.reduce((sum, i) => sum + Number(i.energyKcal), 0);
    const potentialTotalEnergy = currentTotalEnergy + Number(item.energyKcal);

    // An order holds at most 1000 kcal.
    // An item that would take the total above 1000 kcal is not added,
    // and the message "Calorie limit of 1000 kcal exceeded" is shown.
    if (potentialTotalEnergy > 1000) {
      setCalorieError('Calorie limit of 1000 kcal exceeded');
      return;
    }

    setCalorieError(null);
    setOrderSuccess(null);
    const cartLine = {
      cartLineId: `${item.id}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      id: item.id,
      name: item.name,
      price: item.price,
      portionWeight: item.portionWeight,
      energyKcal: item.energyKcal
    };

    setCart((prevCart) => [...prevCart, cartLine]);
  };

  // Remove item from cart
  const handleRemoveFromCart = (cartLineId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartLineId !== cartLineId));
    setCalorieError(null);
  };

  const handleClearCart = () => {
    setCart([]);
    setCalorieError(null);
    setOrderSuccess(null);
  };

  // Confirm and submit order to backend API & MongoDB
  const handleConfirmOrder = async () => {
    if (cart.length === 0) return;

    setIsSubmitting(true);
    setCalorieError(null);
    setOrderSuccess(null);

    try {
      const orderIds = [];
      let totalKcal = 0;

      // Submit each item to the POST /api/v1/orders service
      for (const item of cart) {
        const response = await fetch('http://localhost:5000/api/v1/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            itemName: item.name,
            qty: 1,
            weightG: item.portionWeight,
            customerName: customerName || 'Student'
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to place order');
        }

        const data = await response.json();
        orderIds.push(data.id);
        totalKcal += data.kcal;
      }

      setOrderSuccess({
        message: `Order confirmed for ${customerName ? customerName : 'Student'}!`,
        orderIds,
        totalKcal
      });

      setCart([]);
    } catch (err) {
      console.error('Order submission error:', err);
      setCalorieError(`Could not submit order: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-layout">
      {/* Navbar with routing tabs - switches without full-page reload */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setCalorieError(null);
        }}
        cartCount={cart.length}
      />

      <main className="main-content">
        {activeTab === 'menu' && (
          <Menu
            menuItems={menuItems}
            onAddToCart={handleAddToCart}
            calorieError={calorieError}
          />
        )}

        {activeTab === 'order' && (
          <Order
            customerName={customerName}
            setCustomerName={setCustomerName}
            cart={cart}
            onRemoveFromCart={handleRemoveFromCart}
            calorieError={calorieError}
            onClearCart={handleClearCart}
            onConfirmOrder={handleConfirmOrder}
            orderSuccess={orderSuccess}
            isSubmitting={isSubmitting}
          />
        )}

        {activeTab === 'specials' && <Specials />}
      </main>

      <footer className="footer">
        <p>ITUE301 Advanced Web Development Frameworks • Practical Examination (Set A)</p>
      </footer>
    </div>
  );
}
