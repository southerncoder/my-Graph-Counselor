#!/usr/bin/env node

import { DataLoader } from './dist/utils/dataLoader.js';

async function debugLegal() {
    console.log('🔍 Debugging Legal Dataset...');
    
    try {
        const loader = new DataLoader();
        const { questions, graphData } = await loader.loadDataset('legal');
        
        console.log(`✅ Loaded ${questions.length} questions`);
        console.log(`✅ Graph has ${Object.keys(graphData).length} node types:`);
        
        Object.keys(graphData).forEach(nodeType => {
            console.log(`   ${nodeType}: ${Object.keys(graphData[nodeType]).length} nodes`);
            
            // Show sample node structure
            const nodeIds = Object.keys(graphData[nodeType]);
            if (nodeIds.length > 0) {
                const sampleNode = graphData[nodeType][nodeIds[0]];
                console.log(`   Sample ${nodeType} node:`, Object.keys(sampleNode));
            }
        });
        
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
    }
}

debugLegal();