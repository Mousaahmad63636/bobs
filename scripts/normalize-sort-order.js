// Script to normalize sortOrder values within each category
// This will reassign sortOrder values sequentially (1, 2, 3, etc.) within each category
// based on the current sortOrder, making the values clean and organized

const { getFirestoreDb } = require('../lib/firebase');

const MENU_ITEMS_COLLECTION = 'menuItems';

async function normalizeSortOrder() {
  try {
    console.log('🚀 Starting sortOrder normalization...');
    
    const db = getFirestoreDb();
    
    if (!db) {
      throw new Error('Failed to connect to Firestore database');
    }
    
    // Fetch all menu items
    const snapshot = await db.collection(MENU_ITEMS_COLLECTION).get();
    
    if (snapshot.empty) {
      console.log('✅ No menu items found.');
      return { success: true, updated: 0 };
    }
    
    console.log(`📋 Found ${snapshot.size} menu items to process...`);
    
    // Group items by category
    const itemsByCategory = {};
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const category = data.category || 'uncategorized';
      
      if (!itemsByCategory[category]) {
        itemsByCategory[category] = [];
      }
      
      itemsByCategory[category].push({
        id: doc.id,
        name: data.name,
        sortOrder: data.sortOrder !== undefined ? data.sortOrder : 100,
        createdAt: data.createdAt
      });
    });
    
    console.log(`📊 Found ${Object.keys(itemsByCategory).length} categories`);
    
    let totalUpdated = 0;
    
    // Process each category
    for (const [category, items] of Object.entries(itemsByCategory)) {
      console.log(`\n📁 Processing category: ${category} (${items.length} items)`);
      
      // Sort items by current sortOrder, then by createdAt
      items.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });
      
      // Reassign sortOrder sequentially starting from 1
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const newSortOrder = (i + 1) * 10; // Use increments of 10 to allow easy insertion later
        
        if (item.sortOrder !== newSortOrder) {
          await db.collection(MENU_ITEMS_COLLECTION).doc(item.id).update({
            sortOrder: newSortOrder,
            updatedAt: new Date()
          });
          
          console.log(`  ✅ "${item.name}": ${item.sortOrder} → ${newSortOrder}`);
          totalUpdated++;
        } else {
          console.log(`  ⏭️  "${item.name}": already ${newSortOrder}`);
        }
      }
    }
    
    console.log('\n🎉 Normalization completed!');
    console.log(`📊 Summary:`);
    console.log(`   - Total items: ${snapshot.size}`);
    console.log(`   - Categories: ${Object.keys(itemsByCategory).length}`);
    console.log(`   - Updated: ${totalUpdated}`);
    console.log(`   - Unchanged: ${snapshot.size - totalUpdated}`);
    
    return {
      success: true,
      total: snapshot.size,
      categories: Object.keys(itemsByCategory).length,
      updated: totalUpdated,
      unchanged: snapshot.size - totalUpdated
    };
    
  } catch (error) {
    console.error('💥 Normalization failed:', error);
    throw error;
  }
}

// Run normalization if called directly
if (require.main === module) {
  normalizeSortOrder()
    .then((result) => {
      console.log('\n✨ Normalization result:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Normalization failed:', error);
      process.exit(1);
    });
}

module.exports = { normalizeSortOrder };
