import React from 'react';

const MenuHeader = ({ restaurant }) => {
  // Don't render if no restaurant name
  if (!restaurant?.name) return null;
  
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100">
      <div className="px-4 py-2.5 flex items-center justify-center max-w-lg mx-auto">
        <h1 className="text-base font-semibold text-gray-800 tracking-tight">
          {restaurant.name}
        </h1>
      </div>
    </header>
  );
};

export default MenuHeader;