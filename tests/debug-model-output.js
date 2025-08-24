/**
 * Debug script to see exactly what the model is generating
 */

import { ModelManager } from '../dist/models/index.js';
import { getGraphDefinition, getInstructionTemplate } from '../dist/prompts/templates.js';
import { getExamples } from '../dist/prompts/examples.js';

async function debugModelOutput() {
  console.log('🔍 Debug Model Output\n');

  try {
    // 1. Set up model
    const modelManager = await ModelManager.createWithAutoDetection();
    if (!modelManager) {
      throw new Error('No model provider available');
    }
    console.log(`✅ Using: ${modelManager.getProviderInfo()}`);

    // 2. Create test prompt with Amazon dataset
    const instruction = getInstructionTemplate('base');
    const graphDefinition = getGraphDefinition('amazon');
    const examples = getExamples('amazon', 'short');

    const testPrompt = `${instruction}

${graphDefinition}

${examples}

Question: What is the brand of Samsung Galaxy Phone?
Thought 1:`;

    console.log('\n📤 Sending prompt to model...\n');

    // 3. Get model response
    const response = await modelManager.generateResponse(testPrompt);
    
    console.log('📥 Raw model response:');
    console.log('━'.repeat(70));
    console.log(response.content);
    console.log('━'.repeat(70));

    // 4. Debug parsing
    console.log('\n🔍 Parsing debug:');
    const lines = response.content.trim().split('\n');
    console.log(`Total lines: ${lines.length}`);
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      console.log(`Line ${index + 1}: "${trimmed}"`);
      
      if (trimmed.startsWith('Thought') || trimmed.startsWith('thought')) {
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const thought = trimmed.substring(colonIndex + 1).trim();
          console.log(`  -> THOUGHT: "${thought}"`);
        }
      } else if (trimmed.startsWith('Action') || trimmed.startsWith('action')) {
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const actionString = trimmed.substring(colonIndex + 1).trim();
          console.log(`  -> ACTION: "${actionString}"`);
        }
      } else if (trimmed.includes('Retrieve[') || trimmed.includes('Feature[') || 
                 trimmed.includes('Neighbor[') || trimmed.includes('Degree[') || trimmed.includes('Finish[')) {
        console.log(`  -> POSSIBLE ACTION LINE: "${trimmed}"`);
      }
    });

  } catch (error) {
    console.error('💥 Debug failed:', error);
  }
}

debugModelOutput().catch(console.error);