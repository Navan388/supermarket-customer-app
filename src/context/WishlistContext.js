import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext, storage } from './AuthContext';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [wishlistItems, setWishlistItems] = useState([]);

  // Load wishlist from storage when user logs in
  useEffect(() => {
    const loadWishlist = async () => {
      if (user?._id) {
        try {
          const savedWishlist = await storage.getItem(`wishlist_${user._id}`);
          if (savedWishlist) {
            setWishlistItems(JSON.parse(savedWishlist));
          } else {
            setWishlistItems([]);
          }
        } catch (e) {
          console.log('Error loading wishlist', e);
        }
      } else {
        setWishlistItems([]);
      }
    };
    loadWishlist();
  }, [user?._id]);

  // Save wishlist to storage whenever it changes (and user is logged in)
  useEffect(() => {
    if (user?._id) {
      storage.setItem(`wishlist_${user._id}`, JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user?._id]);

  const addToWishlist = (product) => {
    setWishlistItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === product._id);
      if (existingItem) {
        return prevItems;
      } else {
        return [...prevItems, product];
      }
    });
  };

  const removeFromWishlist = (id) => {
    setWishlistItems((prevItems) => prevItems.filter((item) => item._id !== id));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
