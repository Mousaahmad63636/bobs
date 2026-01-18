import React, { useState } from 'react';
import MenuItem from './MenuItem';
import ItemDialog from './ItemDialog';

const MenuCategory = ({ category, isVisible }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setTimeout(() => setSelectedItem(null), 300);
  };

  if (!isVisible) return null;

  return (
    <section id={category.id} className="mb-2">
      <div className="max-w-lg mx-auto px-3">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden divide-y divide-gray-100">
          {category.items.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onClick={() => handleItemClick(item)}
            />
          ))}
        </div>
      </div>

      <ItemDialog
        item={selectedItem}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
      />
    </section>
  );
};

export default MenuCategory;
