import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext, storage } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('Kochi');

  // Load cart from storage when user logs in
  useEffect(() => {
    const loadCart = async () => {
      if (user?._id) {
        try {
          const savedCart = await storage.getItem(`cart_${user._id}`);
          if (savedCart) {
            setCartItems(JSON.parse(savedCart));
          } else {
            setCartItems([]);
          }
        } catch (e) {
          console.log('Error loading cart', e);
        }
      } else {
        // Clear cart if logged out
        setCartItems([]);
      }
    };
    loadCart();
  }, [user?._id]);

  // Save cart to storage whenever it changes (and user is logged in)
  useEffect(() => {
    if (user?._id) {
      storage.setItem(`cart_${user._id}`, JSON.stringify(cartItems));
    }
  }, [cartItems, user?._id]);

  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === product._id);
      if (existingItem) {
        return prevItems.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + product.qty } : item
        );
      } else {
        return [...prevItems, product];
      }
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== id));
  };

  const updateQty = (id, qty) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => (item._id === id ? { ...item, qty } : item))
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        selectedBranch,
        setSelectedBranch,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
