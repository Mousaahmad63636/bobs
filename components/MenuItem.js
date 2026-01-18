import React, { useState } from 'react';
import Image from 'next/image';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const MenuItem = React.memo(({ item, onClick }) => {
  const { addToCart } = useCart();
  const { currencySymbol } = useSettings();
  const [imageError, setImageError] = useState(false);
  const [showAdded, setShowAdded] = useState(false);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(item, 1, '');
    setShowAdded(true);
    setTimeout(() => setShowAdded(false), 600);
  };

  return (
    <div
      className="bg-white active:bg-gray-50 transition-colors duration-150"
      onClick={onClick}
    >
      <div className="flex items-center gap-3 p-3">
        {/* Image */}
        <div className="relative flex-shrink-0">
          {item.image && !imageError ? (
            <Image
              src={item.image}
              alt={item.name}
              width={72}
              height={72}
              className="w-[72px] h-[72px] rounded-xl object-cover"
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R+Rw="
              priority={false}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-[72px] h-[72px] rounded-xl bg-gray-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          {item.popular && (
            <div className="absolute -top-1 -left-1 bg-amber-500 text-white w-5 h-5 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 leading-tight mb-0.5">
            {item.name}
          </h3>
          
          {item.description && (
            <p className="text-sm text-gray-500 line-clamp-2 mb-1 leading-relaxed">
              {item.description}
            </p>
          )}

          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-red-600">
              {parseFloat(item.price).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {currencySymbol}
            </span>
            {item.prepTime && (
              <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {item.prepTime}
              </span>
            )}
          </div>
        </div>

        {/* Add Button */}
        <button
          onClick={handleQuickAdd}
          className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
            showAdded
              ? 'bg-red-500 scale-110'
              : 'bg-red-600 hover:bg-red-700 active:scale-95'
          }`}
          aria-label={`Add ${item.name} to cart`}
        >
          {showAdded ? (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
});

export default MenuItem;
