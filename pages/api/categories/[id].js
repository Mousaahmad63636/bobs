import categoriesService from '../../../services/categoriesService';
import { getFirestoreDb, MENU_ITEMS_COLLECTION } from '../../../lib/firebase';

export default async function handler(req, res) {
  const { method, query } = req;
  const { id } = query;

  try {
    switch (method) {
      case 'GET':
        const category = await categoriesService.getCategoryById(id);
        if (!category) {
          return res.status(404).json({ error: 'Category not found' });
        }
        res.status(200).json(category);
        break;

      case 'PUT':
        console.log('=== CATEGORY UPDATE DEBUG ===');
        console.log('Category ID:', id);
        console.log('Request body:', JSON.stringify(req.body, null, 2));
        const updatedCategory = await categoriesService.updateCategory(id, req.body);
        console.log('Updated category:', JSON.stringify(updatedCategory, null, 2));
        res.status(200).json(updatedCategory);
        break;

      case 'DELETE':
        // First, get the category to check for subcategories
        const categoryToDelete = await categoriesService.getCategoryById(id);
        if (!categoryToDelete) {
          return res.status(404).json({ error: 'Category not found' });
        }

        // Check if category has subcategories
        const subcategories = categoryToDelete.subcategories || [];
        if (subcategories.length > 0) {
          return res.status(400).json({ 
            error: 'Cannot delete category', 
            message: `This category has ${subcategories.length} subcategory(ies). Please delete all subcategories first.`
          });
        }

        // Check if there are any menu items in this category (items have category format: "mainCatId-subCatId")
        const db = getFirestoreDb();
        if (db) {
          const allItemsSnapshot = await db.collection(MENU_ITEMS_COLLECTION).get();
          let itemsInCategory = 0;
          allItemsSnapshot.forEach(doc => {
            const data = doc.data();
            // Check if item's category starts with this main category ID
            if (data.category && data.category.startsWith(`${id}-`)) {
              itemsInCategory++;
            }
          });

          if (itemsInCategory > 0) {
            return res.status(400).json({ 
              error: 'Cannot delete category', 
              message: `This category has ${itemsInCategory} menu item(s). Please delete or move all items first.`
            });
          }
        }

        // Safe to delete - actually delete from database
        await categoriesService.hardDeleteCategory(id);
        res.status(200).json({ success: true, message: 'Category deleted successfully' });
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  } catch (error) {
    console.error('Category API error:', error);
    res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
}
