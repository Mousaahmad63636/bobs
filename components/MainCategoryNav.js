import React from 'react';

const MainCategoryNav = ({ mainCategories, activeMainCategory, onMainCategoryChange }) => {
  if (!mainCategories || mainCategories.length === 0) return null;

  return (
    <nav className="bg-white sticky top-0 z-20 shadow-sm">
      <div className="max-w-lg mx-auto">
        <div className="flex overflow-x-auto scrollbar-hide gap-1 px-3 py-2">
          {mainCategories.map((category) => {
            const isActive = activeMainCategory === category.id;

            return (
              <button
                key={category.id}
                onClick={() => onMainCategoryChange(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300'
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default MainCategoryNav;