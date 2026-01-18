import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const CartDrawer = () => {
  const { phoneNumber, currencySymbol, deliveryFee } = useSettings();
  const {
    cartItems,
    isCartOpen,
    customerInfo,
    closeCart,
    removeFromCart,
    updateQuantity,
    updateNote,
    updateCustomerInfo,
    clearCart,
    getTotalItems,
    getTotalPrice,
    formatCartForWhatsApp
  } = useCart();

  
  const handleNameChange = (e) => {
    updateCustomerInfo({ ...customerInfo, name: e.target.value });
  };

  const handleAddressChange = (e) => {
    updateCustomerInfo({ ...customerInfo, address: e.target.value });
  };

  
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCartOpen]);

  const handleSendToWhatsApp = () => {
    const message = formatCartForWhatsApp(currencySymbol, deliveryFee);
    const formattedNumber = phoneNumber.replace(/\s+/g, '');
    window.open(`https://wa.me/${formattedNumber}?text=${message}`, '_blank');
  };

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
        <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Your Order</h2>
            <button
              onClick={closeCart}
              className="p-2 -mr-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close cart"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <p className="text-gray-500 font-medium">Your cart is empty</p>
                <p className="text-gray-400 text-sm mt-1">Add items to get started</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {cartItems.map((item) => (
                  <div key={item.cartItemId} className="p-4">
                    <div className="flex gap-3">
                      {/* Image */}
                      <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-medium text-gray-900 leading-tight">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-0.5"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-red-600 mt-0.5">
                          {parseFloat(item.price).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {currencySymbol}
                        </p>

                        {/* Quantity */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center text-white hover:bg-red-700 transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {(parseFloat(item.price) * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {currencySymbol}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Note */}
                    <input
                      type="text"
                      value={item.note}
                      onChange={(e) => updateNote(item.cartItemId, e.target.value)}
                      placeholder="Add a note (optional)"
                      className="mt-2 w-full text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-3 bg-gray-50/50">
              {/* Customer Info */}
              <div className="space-y-1.5 mb-3">
                <input
                  type="text"
                  value={customerInfo.name}
                  onChange={handleNameChange}
                  placeholder="Your name"
                  className="w-full text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={customerInfo.address}
                  onChange={handleAddressChange}
                  placeholder="Delivery address"
                  className="w-full text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={customerInfo.addressDetails || ''}
                  onChange={(e) => updateCustomerInfo({ ...customerInfo, addressDetails: e.target.value })}
                  placeholder="Building, floor, landmark (optional)"
                  className="w-full text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                
              </div>

              {/* Clear all */}
              <div className="flex justify-end mb-2">
                <button
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-600 transition-colors"
                >
                  Clear all
                </button>
              </div>

              {/* Total & WhatsApp Button */}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Subtotal</span>
                  <span>{Math.round(getTotalPrice()).toLocaleString()} {currencySymbol}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                  <span>Delivery</span>
                  <span>{Math.round(deliveryFee).toLocaleString()} {currencySymbol}</span>
                </div>
              )}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-500">{getTotalItems()} items</p>
                  <p className="text-lg font-bold text-gray-900">{Math.round(getTotalPrice() + (deliveryFee || 0)).toLocaleString()} {currencySymbol}</p>
                </div>
              </div>
              <button
                onClick={handleSendToWhatsApp}
                disabled={!customerInfo.name?.trim() || !customerInfo.address?.trim()}
                className={`w-full font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
                  !customerInfo.name?.trim() || !customerInfo.address?.trim()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#25D366] hover:bg-[#1ebe5d] text-white active:scale-[0.98]'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span>Send Order</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
