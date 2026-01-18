import React, { useRef, useEffect } from 'react';

const SubcategorySlider = ({ subcategories, activeSubcategory, onSubcategoryChange }) => {
  const scrollContainerRef = useRef(null);
  const activeButtonRef = useRef(null);

  // Auto-scroll to active subcategory
  useEffect(() => {
    if (activeButtonRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const button = activeButtonRef.current;
      const containerRect = container.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      
      if (buttonRect.left < containerRect.left || buttonRect.right > containerRect.right) {
        button.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeSubcategory]);

  if (!subcategories || subcategories.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border-b border-gray-100 sticky top-[52px] z-10">
      <div className="max-w-lg mx-auto">
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto scrollbar-hide gap-2 px-3 py-2"
        >
          {subcategories.map((subcategory) => {
            const isActive = activeSubcategory === subcategory.id;
            return (
              <button
                key={subcategory.id}
                ref={isActive ? activeButtonRef : null}
                onClick={() => onSubcategoryChange(subcategory.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0 ${
                  isActive
                    ? 'bg-red-600 text-white'
                    : 'bg-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                {subcategory.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SubcategorySlider;