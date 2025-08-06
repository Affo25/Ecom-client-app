'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Cart Context
const CartContext = createContext();

// Cart Actions
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Cart Reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const { product, quantity = 1, selectedSize, selectedColor } = action.payload;
      
      // Create unique item key based on product id and selected options
      const itemKey = `${product._id || product.id}-${selectedSize || 'no-size'}-${selectedColor || 'no-color'}`;
      
      const existingItemIndex = state.items.findIndex(item => item.key === itemKey);
      
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        const updatedItems = state.items.map((item, index) => 
          index === existingItemIndex 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
        
        const newState = {
          ...state,
          items: updatedItems,
          totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
          totalAmount: updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };
        
        localStorage.setItem('cart', JSON.stringify(newState));
        return newState;
      } else {
        // Add new item - ensure all values are primitive types
        const newItem = {
          key: itemKey,
          id: String(product._id || product.id || ''),
          name: String(product.name || ''),
          price: Number(product.sale_price || product.price || 0),
          image: String(product.images?.[0] || '/theme2/assets/images/default-product.png'),
          quantity: Number(quantity || 1),
          selectedSize: String(selectedSize || ''),
          selectedColor: String(selectedColor || ''),
          stock: Number(product.stock || 999)
        };
        
        const updatedItems = [...state.items, newItem];
        
        const newState = {
          ...state,
          items: updatedItems,
          totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
          totalAmount: updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };
        
        localStorage.setItem('cart', JSON.stringify(newState));
        return newState;
      }
    }
    
    case CART_ACTIONS.REMOVE_ITEM: {
      const updatedItems = state.items.filter(item => item.key !== action.payload.key);
      
      const newState = {
        ...state,
        items: updatedItems,
        totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
        totalAmount: updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };
      
      localStorage.setItem('cart', JSON.stringify(newState));
      return newState;
    }
    
    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { key, quantity } = action.payload;
      
      if (quantity <= 0) {
        return cartReducer(state, { type: CART_ACTIONS.REMOVE_ITEM, payload: { key } });
      }
      
      const updatedItems = state.items.map(item =>
        item.key === key ? { ...item, quantity: Math.min(quantity, item.stock) } : item
      );
      
      const newState = {
        ...state,
        items: updatedItems,
        totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
        totalAmount: updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };
      
      localStorage.setItem('cart', JSON.stringify(newState));
      return newState;
    }
    
    case CART_ACTIONS.CLEAR_CART: {
      const newState = {
        items: [],
        totalItems: 0,
        totalAmount: 0
      };
      
      localStorage.setItem('cart', JSON.stringify(newState));
      return newState;
    }
    
    case CART_ACTIONS.LOAD_CART: {
      return action.payload;
    }
    
    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
  totalItems: 0,
  totalAmount: 0
};

// Cart Provider Component
export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        dispatch({ type: CART_ACTIONS.LOAD_CART, payload: parsedCart });
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
    }
  }, []);

  // Cart actions
  const addToCart = (product, quantity = 1, selectedSize = '', selectedColor = '') => {
    console.log('🛒 Adding to cart:', { product: product.name, quantity, selectedSize, selectedColor });
    dispatch({
      type: CART_ACTIONS.ADD_ITEM,
      payload: { product, quantity, selectedSize, selectedColor }
    });
  };

  const removeFromCart = (key) => {
    console.log('🗑️ Removing from cart:', key);
    dispatch({
      type: CART_ACTIONS.REMOVE_ITEM,
      payload: { key }
    });
  };

  const updateQuantity = (key, quantity) => {
    console.log('📊 Updating quantity:', { key, quantity });
    dispatch({
      type: CART_ACTIONS.UPDATE_QUANTITY,
      payload: { key, quantity }
    });
  };

  const clearCart = () => {
    console.log('🧹 Clearing cart');
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  const getCartItem = (productId, selectedSize = '', selectedColor = '') => {
    const itemKey = `${productId}-${selectedSize || 'no-size'}-${selectedColor || 'no-color'}`;
    return cart.items.find(item => item.key === itemKey);
  };

  const isInCart = (productId, selectedSize = '', selectedColor = '') => {
    return !!getCartItem(productId, selectedSize, selectedColor);
  };

  // Calculate totals with tax and shipping
  const getOrderSummary = () => {
    const subtotal = Number(cart.totalAmount || 0);
    const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + shipping + tax;
    
    return {
      subtotal: Number(subtotal.toFixed(2)),
      shipping: Number(shipping.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number(total.toFixed(2))
    };
  };

  const contextValue = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartItem,
    isInCart,
    getOrderSummary
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;