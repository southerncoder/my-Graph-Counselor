/**
 * Test real data loading with the DataLoader
 */

console.log('🧪 Starting real data loading test...');

import { DataLoader } from './dist/utils/dataLoader.js';

console.log('✅ DataLoader imported successfully');

async function testRealDataLoading() {
  console.log('🧪 Testing Real Data Loading\n');
  console.log('═══════════════════════════════════════════════════════════════════════════\n');

  // Use absolute path for data
  console.log('Creating DataLoader...');
  const dataLoader = new DataLoader('d:/Code/PersonalDev/Graph-Counselor/data/processed_data');
  console.log('DataLoader created successfully');

  // Test 1: Get available datasets
  console.log('📋 Getting available datasets...');
  let datasets;
  try {
    datasets = dataLoader.getAvailableDatasets();
    console.log(`   ${datasets.join(', ')}\n`);
  } catch (error) {
    console.error('Error getting datasets:', error);
    return;
  }

  // Test 2: Check dataset existence
  console.log('🔍 Checking dataset existence:');
  for (const dataset of datasets) {
    const exists = await dataLoader.datasetExists(dataset);
    console.log(`   ${dataset}: ${exists ? '✅' : '❌'}`);
  }
  console.log();

  // Test 3: Check maple subdatasets
  console.log('🍁 Checking maple subdatasets:');
  const mapleSubdatasets = await dataLoader.getMapleSubdatasets();
  console.log(`   Found ${mapleSubdatasets.length} subdatasets: ${mapleSubdatasets.join(', ')}\n`);

  // Test 4: Load a real dataset (try DBLP first)
  console.log('📊 Testing dataset loading with DBLP:');
  try {
    const dblpResult = await dataLoader.loadDataset('dblp');
    console.log(`   ✅ Successfully loaded DBLP dataset`);
    console.log(`   📄 Questions: ${dblpResult.questions.length}`);
    console.log(`   🔗 Graph node types: ${Object.keys(dblpResult.graphData).length}`);
    
    // Show sample questions
    console.log('\n   Sample questions:');
    dblpResult.questions.slice(0, 3).forEach((q, i) => {
      console.log(`   ${i + 1}. ${q.qid}: ${q.question}`);
      console.log(`      Answer: ${q.answer}`);
    });

    // Show graph structure
    console.log('\n   Graph structure:');
    Object.keys(dblpResult.graphData).forEach(nodeType => {
      const nodeCount = Object.keys(dblpResult.graphData[nodeType]).length;
      console.log(`   ${nodeType}: ${nodeCount} nodes`);
    });

    console.log('\n   Node text keys:');
    Object.entries(dblpResult.nodeTextKeys).forEach(([nodeType, textKey]) => {
      console.log(`   ${nodeType}: ${textKey}`);
    });

  } catch (error) {
    console.log(`   ❌ Failed to load DBLP: ${error}`);
  }

  // Test 5: Load another dataset (Amazon)
  console.log('\n📊 Testing dataset loading with Amazon:');
  try {
    const amazonResult = await dataLoader.loadDataset('amazon');
    console.log(`   ✅ Successfully loaded Amazon dataset`);
    console.log(`   📄 Questions: ${amazonResult.questions.length}`);
    console.log(`   🔗 Graph node types: ${Object.keys(amazonResult.graphData).length}`);
    
    // Show sample questions
    console.log('\n   Sample questions:');
    amazonResult.questions.slice(0, 2).forEach((q, i) => {
      console.log(`   ${i + 1}. ${q.qid}: ${q.question.substring(0, 100)}...`);
      console.log(`      Answer: ${q.answer}`);
    });

  } catch (error) {
    console.log(`   ❌ Failed to load Amazon: ${error}`);
  }

  // Test 6: Test with a maple subdataset
  if (mapleSubdatasets.length > 0) {
    const subdataset = mapleSubdatasets[0];
    console.log(`\n🍁 Testing maple subdataset loading (${subdataset}):`);
    try {
      const mapleResult = await dataLoader.loadDataset('maple', subdataset);
      console.log(`   ✅ Successfully loaded Maple/${subdataset} dataset`);
      console.log(`   📄 Questions: ${mapleResult.questions.length}`);
      console.log(`   🔗 Graph node types: ${Object.keys(mapleResult.graphData).length}`);
      
      // Show sample questions
      console.log('\n   Sample questions:');
      mapleResult.questions.slice(0, 2).forEach((q, i) => {
        console.log(`   ${i + 1}. ${q.qid}: ${q.question.substring(0, 100)}...`);
        console.log(`      Answer: ${q.answer}`);
      });

    } catch (error) {
      console.log(`   ❌ Failed to load Maple/${subdataset}: ${error}`);
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════════════════════');
  console.log('🏁 Real data loading test complete!');
}

// Run the test
console.log('About to run test function...');
testRealDataLoading().then(() => {
  console.log('Test completed successfully');
}).catch(error => {
  console.error('Test failed:', error);
});

export { testRealDataLoading };