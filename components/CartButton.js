import React from 'react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const CartButton = () => {
  const { getTotalItems, getTotalPrice, toggleCart } = useCart();
  const { currencySymbol } = useSettings();
  const totalItems = getTotalItems();

  if (totalItems === 0) return null;

  return (
    <button
      onClick={toggleCart}
      className="fixed bottom-4 left-4 right-4 z-40 max-w-lg mx-auto bg-red-600 hover:bg-red-700 text-white rounded-2xl shadow-xl py-3.5 px-5 flex items-center justify-between transition-all duration-200 active:scale-[0.98]"
      aria-label={`View cart with ${totalItems} items`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className="absolute -top-2 -right-2 bg-white text-red-600 text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {totalItems > 99 ? '99' : totalItems}
          </span>
        </div>
        <span className="font-semibold text-sm">View Cart</span>
      </div>
      <span className="font-bold text-base">
        {Math.round(getTotalPrice()).toLocaleString()} {currencySymbol}
      </span>
    </button>
  );
};

export default CartButton;
