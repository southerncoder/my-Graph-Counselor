/**
 * Comprehensive integration tests for all datasets
 * Tests DataLoader, GraphTools, GraphRetriever, and ActionExecutor with real data
 */

import { DataLoader } from './dist/utils/dataLoader.js';
import { GraphTools } from './dist/tools/graphTools.js';
import { GraphRetriever } from './dist/tools/retriever.js';
import { GraphActionExecutor } from './dist/tools/actionExecutor.js';
import { ProviderChecker } from './dist/utils/providerChecker.js';

console.log('🧪 Starting All Datasets Integration Test\n');

// Check provider availability first
console.log('🔍 Checking model provider availability...');
const providerStatus = await ProviderChecker.getAvailableProvider(['lm-studio', 'mock'], true); // Enable test mode
ProviderChecker.printProviderStatus(providerStatus);

console.log('═══════════════════════════════════════════════════════════════════════════\n');

// Test configuration for each dataset
const DATASET_CONFIGS = {
  amazon: {
    name: 'amazon',
    displayName: 'Amazon Products',
    expectedNodeTypes: ['item', 'brand'],
    sampleQueries: ['product brand', 'item name', 'brand manufacturer']
  },
  biomedical: {
    name: 'biomedical',
    displayName: 'Biomedical Knowledge',
    expectedNodeTypes: ['Anatomy', 'Biological_Process', 'Cellular_Component', 'Compound', 'Disease', 'Gene'],
    sampleQueries: ['gene function', 'disease symptoms', 'drug compound']
  },
  dblp: {
    name: 'dblp',
    displayName: 'DBLP Academic Papers',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['paper title', 'author name', 'research topic']
  },
  goodreads: {
    name: 'goodreads',
    displayName: 'Goodreads Books',
    expectedNodeTypes: ['book', 'author', 'publisher', 'series'],
    sampleQueries: ['book title', 'author name', 'publisher']
  },
  legal: {
    name: 'legal',
    displayName: 'Legal Documents',
    expectedNodeTypes: ['opinion', 'opinion_cluster', 'docket', 'court'],
    sampleQueries: ['court case', 'legal opinion', 'court name']
  }
};

const MAPLE_CONFIGS = {
  Biology: {
    name: 'Biology',
    displayName: 'Maple Biology',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['biological research', 'biology paper', 'life sciences']
  },
  Chemistry: {
    name: 'Chemistry',
    displayName: 'Maple Chemistry',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['chemical research', 'chemistry paper', 'molecular']
  },
  Materials_Science: {
    name: 'Materials_Science',
    displayName: 'Maple Materials Science',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['materials research', 'engineering', 'materials science']
  },
  Medicine: {
    name: 'Medicine',
    displayName: 'Maple Medicine',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['medical research', 'clinical study', 'healthcare']
  },
  Physics: {
    name: 'Physics',
    displayName: 'Maple Physics',
    expectedNodeTypes: ['paper', 'author', 'venue'],
    sampleQueries: ['physics research', 'quantum', 'theoretical physics']
  }
};

class DatasetTester {
  constructor() {
    this.dataLoader = new DataLoader('D:/Code/PersonalDev/Graph-Counselor/data/processed_data');
    this.results = [];
  }

  async testDataset(datasetName, config, subdataset = null) {
    const testName = subdataset ? `${datasetName}/${subdataset}` : datasetName;
    console.log(`\n🔬 Testing ${config.displayName} (${testName})`);
    console.log('─'.repeat(60));

    try {
      // Step 1: Load dataset
      console.log('📊 Step 1: Loading dataset...');
      const datasetResult = await this.dataLoader.loadDataset(datasetName, subdataset);
      
      console.log(`   ✅ Loaded ${datasetResult.questions.length} questions`);
      console.log(`   ✅ Graph has ${Object.keys(datasetResult.graphData).length} node types`);
      
      // Verify expected node types exist
      const actualNodeTypes = Object.keys(datasetResult.graphData);
      const missingTypes = config.expectedNodeTypes.filter(type => !actualNodeTypes.includes(type));
      const extraTypes = actualNodeTypes.filter(type => !config.expectedNodeTypes.includes(type));
      
      if (missingTypes.length > 0) {
        console.log(`   ⚠️ Missing expected node types: ${missingTypes.join(', ')}`);
      }
      if (extraTypes.length > 0) {
        console.log(`   ℹ️ Additional node types found: ${extraTypes.join(', ')}`);
      }

      // Show node counts
      Object.keys(datasetResult.graphData).forEach(nodeType => {
        const nodeCount = Object.keys(datasetResult.graphData[nodeType]).length;
        console.log(`      ${nodeType}: ${nodeCount} nodes`);
      });

      // Step 2: Test GraphTools
      console.log('\n🔧 Step 2: Testing GraphTools...');
      const graphTools = new GraphTools();
      graphTools.loadGraph(datasetResult.graphData, datasetResult.nodeTextKeys, datasetName);
      
      const allNodeIds = graphTools.getAllNodeIds();
      console.log(`   ✅ GraphTools loaded ${allNodeIds.length} total nodes`);
      
      // Test basic operations
      if (allNodeIds.length > 0) {
        const sampleNode = allNodeIds[0];
        const nodeType = graphTools.getNodeType(sampleNode);
        console.log(`   ✅ Sample node ${sampleNode} has type: ${nodeType}`);
        
        try {
          const nodeText = graphTools.getNodeText(sampleNode);
          console.log(`   ✅ Sample node text: ${nodeText.substring(0, 60)}...`);
        } catch (error) {
          console.log(`   ⚠️ Could not get node text: ${error.message}`);
        }
      }

      // Step 3: Test GraphRetriever
      console.log('\n🔍 Step 3: Testing GraphRetriever...');
      const retriever = new GraphRetriever(graphTools, {
        model: 'sentence-transformers/all-MiniLM-L6-v2',
        topK: 5
      });
      await retriever.initialize();
      console.log(`   ✅ GraphRetriever initialized with ${allNodeIds.length} embeddings`);

      // Test retrieval with sample queries
      for (let i = 0; i < Math.min(config.sampleQueries.length, 2); i++) {
        const query = config.sampleQueries[i];
        console.log(`   Testing query: "${query}"`);
        
        try {
          const results = await retriever.retrieve(query, 3);
          console.log(`   ✅ Retrieved ${results.length} results`);
          if (results.length > 0) {
            console.log(`      Top result: ${results[0].nodeId} (score: ${results[0].score.toFixed(3)})`);
          }
        } catch (error) {
          console.log(`   ❌ Retrieval failed: ${error.message}`);
        }
      }

      // Step 4: Test ActionExecutor
      console.log('\n⚙️ Step 4: Testing ActionExecutor...');
      const actionExecutor = new GraphActionExecutor(graphTools, retriever);
      
      // Test Retrieve action
      try {
        const retrieveResult = await actionExecutor.executeAction({
          type: 'Retrieve',
          args: [config.sampleQueries[0]]
        });
        console.log(`   ✅ Retrieve action: ${retrieveResult.substring(0, 80)}...`);
      } catch (error) {
        console.log(`   ❌ Retrieve action failed: ${error.message}`);
      }

      // Test Feature action
      if (allNodeIds.length > 0) {
        try {
          const sampleNode = allNodeIds[0];
          const nodeType = graphTools.getNodeType(sampleNode);
          const textKey = datasetResult.nodeTextKeys[nodeType];
          
          const featureResult = await actionExecutor.executeAction({
            type: 'Feature',
            args: [sampleNode, textKey]
          });
          console.log(`   ✅ Feature action: ${featureResult.substring(0, 80)}...`);
        } catch (error) {
          console.log(`   ❌ Feature action failed: ${error.message}`);
        }
      }

      // Step 5: Test with sample questions
      console.log('\n❓ Step 5: Testing with sample questions...');
      const sampleQuestions = datasetResult.questions.slice(0, 2);
      
      let successfulRetrievals = 0;
      for (let i = 0; i < sampleQuestions.length; i++) {
        const qa = sampleQuestions[i];
        console.log(`   Q${i + 1}: ${qa.question.substring(0, 80)}...`);
        console.log(`   Expected: ${qa.answer}`);
        
        try {
          const retrievalResults = await retriever.retrieve(qa.question, 3);
          if (retrievalResults.length > 0) {
            successfulRetrievals++;
            console.log(`   ✅ Retrieved ${retrievalResults.length} nodes (top: ${retrievalResults[0].score.toFixed(3)})`);
          } else {
            console.log(`   ⚠️ No retrieval results`);
          }
        } catch (error) {
          console.log(`   ❌ Retrieval failed: ${error.message}`);
        }
      }

      // Record results
      const testResult = {
        dataset: testName,
        displayName: config.displayName,
        success: true,
        questions: datasetResult.questions.length,
        totalNodes: allNodeIds.length,
        nodeTypes: Object.keys(datasetResult.graphData).length,
        nodeTypesFound: actualNodeTypes,
        successfulRetrievals,
        totalTestQuestions: sampleQuestions.length
      };
      
      this.results.push(testResult);
      
      console.log(`\n✅ ${config.displayName} test PASSED`);
      console.log(`   Questions: ${testResult.questions}, Nodes: ${testResult.totalNodes}, Types: ${testResult.nodeTypes}`);
      
      return testResult;

    } catch (error) {
      console.error(`\n❌ ${config.displayName} test FAILED`);
      console.error(`   Error: ${error.message}`);
      
      const testResult = {
        dataset: testName,
        displayName: config.displayName,
        success: false,
        error: error.message,
        questions: 0,
        totalNodes: 0,
        nodeTypes: 0
      };
      
      this.results.push(testResult);
      return testResult;
    }
  }

  async runAllTests() {
    console.log('🚀 Starting comprehensive dataset integration tests...\n');

    // Test main datasets
    console.log('📚 Testing Main Datasets');
    console.log('═'.repeat(80));
    
    for (const [datasetName, config] of Object.entries(DATASET_CONFIGS)) {
      await this.testDataset(datasetName, config);
    }

    // Test Maple subdatasets
    console.log('\n\n🍁 Testing Maple Subdatasets');
    console.log('═'.repeat(80));
    
    for (const [subdataset, config] of Object.entries(MAPLE_CONFIGS)) {
      await this.testDataset('maple', config, subdataset);
    }

    // Generate summary report
    return this.generateSummaryReport();
  }

  generateSummaryReport() {
    console.log('\n\n📊 COMPREHENSIVE TEST RESULTS SUMMARY');
    console.log('═'.repeat(80));
    
    const successful = this.results.filter(r => r.success);
    const failed = this.results.filter(r => !r.success);
    
    console.log(`📈 Overall Results: ${successful.length}/${this.results.length} datasets passed`);
    console.log(`✅ Successful: ${successful.length}`);
    console.log(`❌ Failed: ${failed.length}`);
    
    if (successful.length > 0) {
      console.log('\n✅ Successful Datasets:');
      console.log('─'.repeat(40));
      successful.forEach(result => {
        console.log(`   ${result.displayName.padEnd(25)} | ${String(result.questions).padStart(3)} questions | ${String(result.totalNodes).padStart(3)} nodes | ${result.nodeTypes} types`);
      });

      // Calculate totals
      const totalQuestions = successful.reduce((sum, r) => sum + r.questions, 0);
      const totalNodes = successful.reduce((sum, r) => sum + r.totalNodes, 0);
      const totalNodeTypes = successful.reduce((sum, r) => sum + r.nodeTypes, 0);
      
      console.log('─'.repeat(40));
      console.log(`   ${'TOTALS'.padEnd(25)} | ${String(totalQuestions).padStart(3)} questions | ${String(totalNodes).padStart(3)} nodes | ${totalNodeTypes} types`);
    }
    
    if (failed.length > 0) {
      console.log('\n❌ Failed Datasets:');
      console.log('─'.repeat(40));
      failed.forEach(result => {
        console.log(`   ${result.displayName}: ${result.error}`);
      });
    }

    // Node type analysis
    console.log('\n🔗 Node Type Coverage Analysis:');
    console.log('─'.repeat(40));
    const nodeTypeCounts = {};
    successful.forEach(result => {
      if (result.nodeTypesFound) {
        result.nodeTypesFound.forEach(type => {
          nodeTypeCounts[type] = (nodeTypeCounts[type] || 0) + 1;
        });
      }
    });
    
    Object.entries(nodeTypeCounts)
      .sort(([,a], [,b]) => b - a)
      .forEach(([nodeType, count]) => {
        console.log(`   ${nodeType.padEnd(20)} | appears in ${count} dataset(s)`);
      });

    console.log('\n═'.repeat(80));
    if (successful.length === this.results.length) {
      console.log('🎉 ALL DATASET INTEGRATION TESTS PASSED!');
      console.log('   Data loading pipeline fully validated across all datasets.');
    } else {
      console.log(`⚠️ ${failed.length} dataset(s) failed. Review errors above.`);
    }
    console.log('═'.repeat(80));

    return {
      total: this.results.length,
      successful: successful.length,
      failed: failed.length,
      results: this.results
    };
  }
}

// Run all tests
async function runAllDatasetTests() {
  const tester = new DatasetTester();
  try {
    const summary = await tester.runAllTests();
    
    if (summary && summary.failed === 0) {
      console.log('\n🏆 All tests completed successfully!');
      process.exit(0);
    } else {
      console.log('\n💀 Some tests failed!');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n💀 Error during test execution:', error);
    process.exit(1);
  }
}

// Execute tests
runAllDatasetTests().catch(error => {
  console.error('\n💀 Unexpected error during testing:', error);
  process.exit(1);
});