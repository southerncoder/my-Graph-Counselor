#!/usr/bin/env node

import { DataLoader } from './dist/utils/dataLoader.js';
import { GraphTools } from './dist/tools/graphTools.js';
import { GraphRetriever } from './dist/tools/retriever.js';

async function testLegalOnly() {
    console.log('🔍 Testing Legal Dataset Integration...');
    
    try {
        // Step 1: Load data
        const loader = new DataLoader();
        const { questions, graphData } = await loader.loadDataset('legal');
        console.log(`✅ Loaded ${questions.length} questions`);
        
        // Step 2: Test GraphTools
        const graphTools = new GraphTools(graphData, 'legal');
        const allNodeIds = graphTools.getAllNodeIds();
        console.log(`✅ GraphTools loaded ${allNodeIds.length} total nodes`);
        
        // Test a sample node
        const sampleNode = allNodeIds[0];
        const nodeText = graphTools.getNodeText(sampleNode);
        console.log(`✅ Sample node text: ${nodeText.substring(0, 50)}...`);
        
        // Step 3: Test GraphRetriever 
        const retriever = new GraphRetriever(graphTools, {
          model: 'sentence-transformers/all-MiniLM-L6-v2',
          topK: 5
        });
        await retriever.initialize();
        console.log(`✅ GraphRetriever initialized`);
        
        // Test retrieval
        const results = await retriever.retrieve('court case');
        console.log(`✅ Retrieved ${results.length} results for "court case"`);
        
        console.log('\n🎉 Legal dataset integration test PASSED!');
        
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        console.error(error.stack);
    }
}

testLegalOnly();