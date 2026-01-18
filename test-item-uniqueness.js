// Test script to verify items with same names in different subcategories get unique IDs
const testItemUniqueness = () => {
  console.log('Testing item ID generation for Tirano-2...\n');
  
  // Simulate the ID generation logic
  const generateItemId = (item) => {
    if (item.id) return item.id;
    
    let subcategoryPart = '';
    if (item.category && item.category.includes('-')) {
      subcategoryPart = `${item.category}-`;
    } else if (item.subcategory) {
      subcategoryPart = `${item.subcategory}-`;
    }
    
    const namePart = item.name?.toLowerCase().replace(/\s+/g, '-') || `item-${Date.now()}`;
    return `${subcategoryPart}${namePart}`;
  };
  
  // Test cases
  const testCases = [
    {
      name: 'Margherita',
      category: 'pizza-classic',
      expectedId: 'pizza-classic-margherita'
    },
    {
      name: 'Margherita',
      category: 'pizza-specialty',
      expectedId: 'pizza-specialty-margherita'
    },
    {
      name: 'Caesar Salad',
      category: 'salads-green',
      expectedId: 'salads-green-caesar-salad'
    },
    {
      name: 'Caesar Salad',
      category: 'salads-protein',
      expectedId: 'salads-protein-caesar-salad'
    }
  ];
  
  let passed = 0;
  let failed = 0;
  
  testCases.forEach((testCase, index) => {
    const generatedId = generateItemId(testCase);
    const success = generatedId === testCase.expectedId;
    
    if (success) {
      console.log(`✅ Test ${index + 1} PASSED`);
      console.log(`   Item: "${testCase.name}" in category "${testCase.category}"`);
      console.log(`   Generated ID: ${generatedId}\n`);
      passed++;
    } else {
      console.log(`❌ Test ${index + 1} FAILED`);
      console.log(`   Item: "${testCase.name}" in category "${testCase.category}"`);
      console.log(`   Expected: ${testCase.expectedId}`);
      console.log(`   Got: ${generatedId}\n`);
      failed++;
    }
  });
  
  console.log('='.repeat(50));
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(50));
  
  // Verify uniqueness
  const ids = testCases.map(tc => generateItemId(tc));
  const uniqueIds = new Set(ids);
  
  if (ids.length === uniqueIds.size) {
    console.log('✅ All IDs are unique!');
  } else {
    console.log('❌ WARNING: Duplicate IDs detected!');
  }
};

// Run the test
testItemUniqueness();
