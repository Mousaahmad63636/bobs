import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    address: ''
  });

  // Load customer info from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedInfo = localStorage.getItem('customerInfo');
      if (savedInfo) {
        try {
          setCustomerInfo(JSON.parse(savedInfo));
        } catch (e) {
          console.error('Error loading customer info:', e);
        }
      }
    }
  }, []);

  // Save customer info to localStorage whenever it changes
  const updateCustomerInfo = useCallback((info) => {
    setCustomerInfo(info);
    if (typeof window !== 'undefined') {
      localStorage.setItem('customerInfo', JSON.stringify(info));
    }
  }, []);

  // Add item to cart with optional note
  const addToCart = useCallback((item, quantity = 1, note = '') => {
    setCartItems(prevItems => {
      // Check if item already exists with same note
      const existingIndex = prevItems.findIndex(
        cartItem => cartItem.id === item.id && cartItem.note === note
      );

      if (existingIndex > -1) {
        // Update quantity of existing item
        const updatedItems = [...prevItems];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: updatedItems[existingIndex].quantity + quantity
        };
        return updatedItems;
      }

      // Add new item
      return [...prevItems, {
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity,
        note,
        cartItemId: `${item.id}-${Date.now()}` // Unique ID for cart item
      }];
    });
  }, []);

  // Remove item from cart
  const removeFromCart = useCallback((cartItemId) => {
    setCartItems(prevItems => prevItems.filter(item => item.cartItemId !== cartItemId));
  }, []);

  // Update item quantity
  const updateQuantity = useCallback((cartItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  // Update item note
  const updateNote = useCallback((cartItemId, note) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.cartItemId === cartItemId ? { ...item, note } : item
      )
    );
  }, []);

  // Clear cart
  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Get total items count
  const getTotalItems = useCallback(() => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  }, [cartItems]);

  // Get total price
  const getTotalPrice = useCallback(() => {
    return cartItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
  }, [cartItems]);

  // Format cart for WhatsApp message
  const formatCartForWhatsApp = useCallback((currencySymbol = 'LBP', deliveryFee = 0) => {
    if (cartItems.length === 0) return '';

    let message = '🛒 *My Order*\n';
    message += '━━━━━━━━━━━━━━━\n\n';

    // Customer info
    if (customerInfo.name) {
      message += `👤 *Name:* ${customerInfo.name}\n`;
    }
    if (customerInfo.address) {
      message += `📍 *Address:* ${customerInfo.address}\n`;
    }
    if (customerInfo.addressDetails) {
      message += `🏢 *Details:* ${customerInfo.addressDetails}\n`;
    }
    if (customerInfo.name || customerInfo.address || customerInfo.addressDetails) {
      message += '\n━━━━━━━━━━━━━━━\n\n';
    }

    cartItems.forEach((item, index) => {
      message += `*${index + 1}. ${item.name}*\n`;
      message += `   Qty: ${item.quantity} × ${Math.round(parseFloat(item.price)).toLocaleString()} ${currencySymbol}\n`;
      message += `   Subtotal: ${Math.round(parseFloat(item.price) * item.quantity).toLocaleString()} ${currencySymbol}\n`;
      if (item.note) {
        message += `   📝 Note: ${item.note}\n`;
      }
      message += '\n';
    });

    message += '━━━━━━━━━━━━━━━\n';
    message += `*Total Items:* ${getTotalItems()}\n`;
    message += `*Subtotal:* ${Math.round(getTotalPrice()).toLocaleString()} ${currencySymbol}\n`;
    if (deliveryFee > 0) {
      message += `*Delivery Fee:* ${Math.round(deliveryFee).toLocaleString()} ${currencySymbol}\n`;
    }
    message += `*Grand Total:* ${Math.round(getTotalPrice() + deliveryFee).toLocaleString()} ${currencySymbol}\n`;
    message += '━━━━━━━━━━━━━━━\n\n';
    message += 'Thank you! 🙏';

    return encodeURIComponent(message);
  }, [cartItems, customerInfo, getTotalItems, getTotalPrice]);

  // Open cart drawer
  const openCart = useCallback(() => setIsCartOpen(true), []);

  // Close cart drawer
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  // Toggle cart drawer
  const toggleCart = useCallback(() => setIsCartOpen(prev => !prev), []);

  const value = {
    cartItems,
    isCartOpen,
    customerInfo,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateNote,
    updateCustomerInfo,
    clearCart,
    getTotalItems,
    getTotalPrice,
    formatCartForWhatsApp,
    openCart,
    closeCart,
    toggleCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
