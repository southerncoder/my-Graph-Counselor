/**
 * Test script to verify prompt construction and model response format
 */

import { GraphAgent } from '../dist/agents/graphAgent.js';
import { ModelManager } from '../dist/models/index.js';
import { getGraphDefinition, getInstructionTemplate } from '../dist/prompts/templates.js';
import { getExamples } from '../dist/prompts/examples.js';

async function testPromptFormat() {
  console.log('🧪 Testing Prompt Construction and Response Format\n');

  try {
    // 1. Set up model manager
    console.log('🔍 Setting up model...');
    const modelManager = await ModelManager.createWithAutoDetection();
    if (!modelManager) {
      throw new Error('No model provider available');
    }
    console.log(`✅ Using: ${modelManager.getProviderInfo()}`);

    // 2. Get prompt components
    console.log('📝 Getting prompt components...');
    const graphDefinition = getGraphDefinition('test');
    const examples = getExamples('test', 'short');
    const instruction = getInstructionTemplate('base');

    console.log('\n📋 Instruction Template:');
    console.log('━'.repeat(50));
    console.log(instruction);
    console.log('━'.repeat(50));

    console.log('\n📋 Graph Definition:');
    console.log('━'.repeat(50));
    console.log(graphDefinition);
    console.log('━'.repeat(50));

    console.log('\n📋 Examples:');
    console.log('━'.repeat(50));
    console.log(examples);
    console.log('━'.repeat(50));

    // 3. Create a simple agent config (we won't actually run it)
    const agentConfig = {
      model: 'qwen/qwen3-4b-thinking-2507',
      temperature: 0.1,
      maxTokens: 500,
      maxSteps: 3,
      maxReflections: 1,
      reflexionStrategy: 'None',
      compoundStrategy: 'None',
      dataset: 'test'
    };

    // 4. Create agent to test prompt building
    const agent = new GraphAgent(
      agentConfig,
      modelManager,
      null, // no executor needed for prompt testing
      'test',
      graphDefinition,
      examples,
      instruction
    );

    // 5. Test direct model call with crafted prompt to see formatting
    console.log('\n🔄 Testing direct model call with formatted prompt...');
    
    const testPrompt = `${instruction}

${graphDefinition}

${examples}

Question: What is the brand of Samsung Galaxy Phone?
Thought 1:`;

    console.log('\n📤 Sending this prompt to model:');
    console.log('━'.repeat(70));
    console.log(testPrompt);
    console.log('━'.repeat(70));

    try {
      const response = await modelManager.generateResponse(testPrompt);
      console.log('\n📥 Model response:');
      console.log('━'.repeat(70));
      console.log(response.content);
      console.log('━'.repeat(70));

      // Check if response follows format
      const lines = response.content.trim().split('\n');
      let hasThought = false;
      let hasAction = false;
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('Thought') || trimmed.includes('Thought')) {
          hasThought = true;
          console.log('✅ Found Thought pattern in response');
          break;
        }
        if (trimmed.startsWith('Action') || trimmed.includes('Action')) {
          hasAction = true;
          console.log('✅ Found Action pattern in response');
          break;
        }
      }

      if (!hasThought && !hasAction) {
        console.log('❌ Response does not follow Thought/Action format');
        console.log('💡 The model is giving a direct answer instead of following the structured format');
      }

    } catch (error) {
      console.log('❌ Model call failed:', error.message);
    }

  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

testPromptFormat().catch(console.error);