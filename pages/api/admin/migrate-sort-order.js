// API endpoint to migrate existing menu items to add sortOrder field
import { addSortOrderToExistingItems } from '../../../scripts/add-sort-order';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('🚀 Starting sortOrder migration via API...');
    
    const result = await addSortOrderToExistingItems();
    
    res.status(200).json({
      success: true,
      message: 'Migration completed successfully',
      ...result
    });
    
  } catch (error) {
    console.error('Migration API error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Migration failed',
      message: error.message
    });
  }
}
