/**
 * Test script to verify agent response formatting
 */

import { GraphAgent } from '../dist/agents/graphAgent.js';
import { GraphActionExecutor } from '../dist/tools/actionExecutor.js';
import { GraphTools } from '../dist/tools/graphTools.js';
import { GraphRetriever } from '../dist/tools/retriever.js';
import { ModelManager } from '../dist/models/index.js';
import { getGraphDefinition, getInstructionTemplate } from '../dist/prompts/templates.js';
import { getExamples } from '../dist/prompts/examples.js';

async function testAgentFormat() {
  console.log('🧪 Testing Agent Response Formatting\n');

  try {
    // 1. Set up simple test graph
    const testGraph = {
      nodes: {
        'item_1': { 
          type: 'item', 
          title: 'Samsung Galaxy Phone',
          brand: 'Samsung',
          price: '699.99'
        },
        'brand_1': {
          type: 'brand',
          name: 'Samsung'
        }
      },
      edges: [
        { source: 'item_1', target: 'brand_1', relation: 'brand' }
      ]
    };

    const nodeTextKeys = { item: 'title', brand: 'name' };

    // 2. Set up model manager
    console.log('🔍 Setting up model...');
    const modelManager = await ModelManager.createWithAutoDetection();
    if (!modelManager) {
      throw new Error('No model provider available');
    }
    console.log(`✅ Using: ${modelManager.getProviderInfo()}`);

    // 3. Set up graph tools
    console.log('🔧 Setting up graph tools...');
    const graphTools = new GraphTools(testGraph, nodeTextKeys);
    const retriever = new GraphRetriever(graphTools);
    const executor = new GraphActionExecutor(graphTools, retriever);

    // 4. Create agent
    console.log('🤖 Creating agent...');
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

    const graphDefinition = getGraphDefinition('test');
    const examples = getExamples('test', 'short');
    const instruction = getInstructionTemplate('base');

    const agent = new GraphAgent(
      agentConfig,
      modelManager,
      executor,
      'test',
      graphDefinition,
      examples,
      instruction
    );

    // 5. Test with simple question
    console.log('❓ Testing with simple question...');
    const question = "What is the brand of Samsung Galaxy Phone?";
    
    console.log(`Q: ${question}`);
    console.log('\n🔄 Running agent...\n');

    try {
      const result = await agent.run(question);
      console.log('✅ Agent completed successfully!');
      console.log('📝 Result:', result);
      console.log('\n📊 Reasoning steps:');
      console.log(agent.formatReasoning());
    } catch (error) {
      console.log('❌ Agent failed:', error.message);
      
      // Try to get any partial reasoning
      const reasoning = agent.getReasoning();
      if (reasoning.length > 0) {
        console.log('\n📊 Partial reasoning captured:');
        console.log(agent.formatReasoning());
      }
    }

  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

testAgentFormat().catch(console.error);