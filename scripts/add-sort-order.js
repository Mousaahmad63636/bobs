// Migration script to add sortOrder field to existing menu items
// This script will NOT delete any existing data

const { getFirestoreDb } = require('../lib/firebase');

const MENU_ITEMS_COLLECTION = 'menuItems';

async function addSortOrderToExistingItems() {
  try {
    console.log('🚀 Starting sortOrder migration for existing menu items...');
    
    const db = getFirestoreDb();
    
    if (!db) {
      throw new Error('Failed to connect to Firestore database');
    }
    
    // Fetch all existing menu items
    const snapshot = await db.collection(MENU_ITEMS_COLLECTION).get();
    
    if (snapshot.empty) {
      console.log('✅ No menu items found. Migration complete.');
      return { success: true, updated: 0, message: 'No items to migrate' };
    }
    
    console.log(`📋 Found ${snapshot.size} menu items to check...`);
    
    let updatedCount = 0;
    let skippedCount = 0;
    
    // Process each item
    for (const doc of snapshot.docs) {
      const data = doc.data();
      const itemId = doc.id;
      
      // Check if sortOrder already exists
      if (data.sortOrder !== undefined) {
        console.log(`⏭️  Skipping "${data.name}" - sortOrder already exists (${data.sortOrder})`);
        skippedCount++;
        continue;
      }
      
      // Add sortOrder field with default value of 100
      try {
        await db.collection(MENU_ITEMS_COLLECTION).doc(itemId).update({
          sortOrder: 100,
          updatedAt: new Date()
        });
        
        console.log(`✅ Added sortOrder to "${data.name}" (ID: ${itemId})`);
        updatedCount++;
      } catch (updateError) {
        console.error(`❌ Failed to update "${data.name}":`, updateError.message);
      }
    }
    
    console.log('\n🎉 Migration completed!');
    console.log(`📊 Summary:`);
    console.log(`   - Total items: ${snapshot.size}`);
    console.log(`   - Updated: ${updatedCount}`);
    console.log(`   - Skipped (already had sortOrder): ${skippedCount}`);
    console.log(`   - Failed: ${snapshot.size - updatedCount - skippedCount}`);
    
    return {
      success: true,
      total: snapshot.size,
      updated: updatedCount,
      skipped: skippedCount,
      failed: snapshot.size - updatedCount - skippedCount
    };
    
  } catch (error) {
    console.error('💥 Migration failed:', error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  addSortOrderToExistingItems()
    .then((result) => {
      console.log('\n✨ Migration result:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { addSortOrderToExistingItems };
