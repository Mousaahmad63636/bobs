import categoriesService from '../../services/categoriesService';
import { fetchMenuItems } from '../../services/firestoreService';

// Disable static optimization for this API route
export const config = {
  runtime: 'nodejs',
  regions: ['all'],
};

// Transform API menu items and merge with Firestore categories
const transformMenuData = async (apiItems) => {
  try {
    // Fetch dynamic categories from Firestore
    const categories = await categoriesService.getAllCategories();
    
    // If no categories exist, return empty structure
    if (categories.length === 0) {
      return {
        restaurant: {
          name: "",
          description: "",
          location: "Downtown District"
        },
        mainCategories: []
      };
    }
    
    // Group menu items by category
    const categorizedItems = apiItems.reduce((acc, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      
      // Transform item to match expected structure
      acc[category].push({
        id: item.id,
        name: item.name || 'Unknown Item',
        description: item.description || '',
        description2: item.description2 || '',
        price: item.price ? Math.round(parseFloat(item.price)) : '0',
        image: item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
        allergens: Array.isArray(item.allergens) ? item.allergens : [],
        dietary: [],
        isVegetarian: Boolean(item.isVegetarian),
        prepTime: item.prepTime || '',
        popular: Boolean(item.popular),
        ageRestricted: Boolean(item.ageRestricted),
        sortOrder: item.sortOrder !== undefined ? item.sortOrder : 100
      });
      
      return acc;
    }, {});

    // Map Firestore categories to menu structure with items
    const mainCategories = categories.map(category => {
      const subcategoriesWithItems = (category.subcategories || []).map(subcategory => {
        // Find items that belong to this subcategory
        const subcategoryKey = `${category.id}-${subcategory.id}`;
        const items = categorizedItems[subcategoryKey] || [];
        
        // Sort items within this subcategory by sortOrder (lowest to highest), then by createdAt (oldest first)
        items.sort((a, b) => {
          const sortA = a.sortOrder !== undefined ? a.sortOrder : 100;
          const sortB = b.sortOrder !== undefined ? b.sortOrder : 100;
          
          // Primary sort: by sortOrder ascending
          if (sortA !== sortB) {
            return sortA - sortB;
          }
          
          // Secondary sort: by createdAt ascending (older items first, new items at bottom)
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateA - dateB;
        });
        
        return {
          id: subcategory.id,
          name: subcategory.name,
          description: subcategory.description || `${subcategory.name.toLowerCase()}.`,
          items: items
        };
      });

      return {
        id: category.id,
        name: category.name,
        description: category.description,
        color: category.color, // Include color for dynamic theming
        order: category.order,
        subcategories: subcategoriesWithItems
      };
    });

    // Sort categories by order
    mainCategories.sort((a, b) => (a.order || 0) - (b.order || 0));

    return {
      restaurant: {
        name: "",
        description: "",
        location: "Downtown District"
      },
      mainCategories: mainCategories
    };
  } catch (error) {
    console.error('Error transforming menu data:', error);
    // Return empty structure on error
    return {
      restaurant: {
        name: "",
        description: "",
        location: "Downtown District"
      },
      mainCategories: []
    };
  }
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('=== MENU API DEBUG ===');
    console.log('Environment variables check:');
    console.log('- FIREBASE_PROJECT_ID:', process.env.FIREBASE_PROJECT_ID ? 'SET' : 'MISSING');
    console.log('- FIREBASE_CLIENT_EMAIL:', process.env.FIREBASE_CLIENT_EMAIL ? 'SET' : 'MISSING');
    console.log('- FIREBASE_PRIVATE_KEY:', process.env.FIREBASE_PRIVATE_KEY ? `SET (${process.env.FIREBASE_PRIVATE_KEY.substring(0, 50)}...)` : 'MISSING');

    // Fetch raw menu items
    const allMenuItems = await fetchMenuItems();
    console.log('Fetched menu items count:', allMenuItems.length);

    // Filter out items that are out of stock (only show available items to customers)
    const menuItems = allMenuItems.filter(item => !item.outOfStock);
    console.log('Available menu items count:', menuItems.length);

    // Transform with categories
    const transformedData = await transformMenuData(menuItems);
    console.log('Main categories count:', transformedData.mainCategories.length);

    res.status(200).json(transformedData);

  } catch (error) {
    console.error('Menu API error:', error);
    console.error('Error stack:', error.stack);

    // Return fallback data on error
    res.status(200).json({
      restaurant: {
        name: "",
        description: "",
        location: "Downtown District"
      },
      mainCategories: []
    });
  }
}
