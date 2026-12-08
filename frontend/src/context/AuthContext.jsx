import { createContext, useState } from 'react';

export const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'swiftparcel_token';
const STORAGE_CUSTOMER_KEY = 'swiftparcel_customer';

const readStoredCustomer = () => {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOMER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY) || null);
  const [customer, setCustomer] = useState(() => readStoredCustomer());

  const role = customer?.role || null;

  const login = (newToken, customerData) => {
    setToken(newToken);
    setCustomer(customerData);
    localStorage.setItem(STORAGE_TOKEN_KEY, newToken);
    localStorage.setItem(STORAGE_CUSTOMER_KEY, JSON.stringify(customerData));
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_CUSTOMER_KEY);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
