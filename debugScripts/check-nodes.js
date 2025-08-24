import { DataLoader } from '../dist/utils/dataLoader.js';

async function checkNodes() {
  const dataLoader = new DataLoader();
  const result = await dataLoader.loadDataset('amazon');
  
  console.log('Result structure:', Object.keys(result));
  console.log('GraphData structure:', Object.keys(result.graphData || {}));
  
  if (result.graphData && result.graphData.item) {
    console.log('Sample item nodes:');
    Object.keys(result.graphData.item).slice(0, 5).forEach(id => {
      console.log(`  ${id}: ${result.graphData.item[id].title}`);
    });
  }
  
  if (result.graphData && result.graphData.brand) {
    console.log('\nSample brand nodes:');
    Object.keys(result.graphData.brand).slice(0, 5).forEach(id => {
      console.log(`  ${id}: ${result.graphData.brand[id].name}`);
    });
  }
  
  // Look for specific items in questions
  console.log('\nFirst few questions:');
  result.questions.slice(0, 3).forEach((q, i) => {
    console.log(`  ${i}: ${q.question} -> ${q.answer}`);
  });
  
  // Search for items related to our test question
  console.log('\nSearching for Dolica battery:');
  Object.entries(result.graphData.item).forEach(([id, item]) => {
    if (item.title.toLowerCase().includes('dolica') || item.title.toLowerCase().includes('dc-bp511')) {
      console.log(`  ${id}: ${item.title}`);
    }
  });
  
  // Check relationships
  console.log('\nChecking relationships:');
  const firstItemId = Object.keys(result.graphData.item)[0];
  const firstItem = result.graphData.item[firstItemId];
  const firstBrandId = Object.keys(result.graphData.brand)[0];
  const firstBrand = result.graphData.brand[firstBrandId];
  
  console.log('First item ID:', firstItemId);
  console.log('First item:', firstItem.title);
  if (firstItem.neighbors) {
    console.log('First item neighbors:', firstItem.neighbors);
  } else {
    console.log('First item has no neighbors property');
  }
  
  console.log('First brand ID:', firstBrandId);
  console.log('First brand:', firstBrand.name);
  if (firstBrand.neighbors) {
    console.log('First brand neighbors:', firstBrand.neighbors);
  } else {
    console.log('First brand has no neighbors property');
  }
  
  // Look for the Dolica item specifically
  console.log('\nLooking for Dolica item:');
  const dolicaItems = Object.entries(result.graphData.item).filter(([id, item]) => 
    item.title.includes('Dolica DC-BP511')
  );
  if (dolicaItems.length > 0) {
    const [dolicaId, dolicaItem] = dolicaItems[0];
    console.log('Dolica item ID:', dolicaId);
    console.log('Dolica item:', dolicaItem);
    console.log('Dolica neighbors:', dolicaItem.neighbors);
  }
}

checkNodes().catch(console.error);