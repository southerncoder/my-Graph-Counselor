/**
 * Integration test with real model providers
 * Tests the complete pipeline from graph data to agent reasoning with real models
 */

import { ModelManager } from './dist/models/index.js';
import { GraphTools } from './dist/tools/graphTools.js';
import { GraphRetriever } from './dist/tools/retriever.js';
import { GraphActionExecutor } from './dist/tools/actionExecutor.js';
import { GraphAgent } from './dist/agents/graphAgent.js';
import { getGraphDefinition, getInstructionTemplate } from './dist/prompts/templates.js';
import { getExamples } from './dist/prompts/examples.js';

async function testWithRealModel() {
  console.log('🤖 Testing Graph-Counselor with Real Models\n');
  
  // Step 1: Auto-detect available model
  console.log('🔍 1. Auto-detecting available model provider...');
  const modelManager = await ModelManager.createWithAutoDetection();
  
  if (!modelManager) {
    console.log('❌ No model providers available. Please start Ollama, LM Studio, or set OpenAI API key.');
    return;
  }
  
  const providerInfo = modelManager.getProviderInfo();
  console.log(`✅ Using: ${providerInfo.provider} with model: ${providerInfo.model}`);
  if (providerInfo.endpoint) {
    console.log(`   Endpoint: ${providerInfo.endpoint}`);
  }
  
  // Step 2: Test model connection
  console.log('\n📞 2. Testing model connection...');
  const connectionTest = await modelManager.testConnection();
  
  if (!connectionTest.success) {
    console.log(`❌ Connection failed: ${connectionTest.error}`);
    return;
  }
  
  console.log('✅ Model connection successful');
  console.log(`   Response preview: "${connectionTest.response?.content.substring(0, 100)}..."`);
  console.log(`   Token usage: ${connectionTest.response?.usage.totalTokens}`);
  
  // Step 3: Set up test data
  console.log('\n📊 3. Setting up test graph data...');
  
  const testGraphData = {
    paper: {
      'paper_001': {
        title: 'Advanced Graph Neural Networks for Scientific Discovery',
        year: 2023,
        authors: 'Smith, J. et al.',
        venue: 'Nature AI',
        abstract: 'This paper presents novel graph neural network architectures for scientific discovery.',
        keywords: 'graph neural networks, scientific discovery, AI'
      },
      'paper_002': {
        title: 'Molecular Property Prediction using Graph Transformers',
        year: 2023,
        authors: 'Johnson, A. et al.',
        venue: 'ICML',
        abstract: 'We propose graph transformers for molecular property prediction.',
        keywords: 'molecular properties, graph transformers, chemistry'
      },
      'paper_003': {
        title: 'Knowledge Graph Reasoning with Large Language Models',
        year: 2024,
        authors: 'Brown, K. et al.',
        venue: 'AAAI',
        abstract: 'Integration of LLMs with knowledge graph reasoning systems.',
        keywords: 'knowledge graphs, large language models, reasoning'
      }
    },
    author: {
      'author_001': {
        name: 'Dr. John Smith',
        affiliation: 'MIT',
        research_interests: 'graph neural networks, AI for science'
      },
      'author_002': {
        name: 'Dr. Alice Johnson',
        affiliation: 'Stanford',
        research_interests: 'molecular AI, graph transformers'
      }
    }
  };
  
  const testQuestions = [
    {
      qid: 'q1',
      question: 'What is the year of publication for the paper about Advanced Graph Neural Networks?',
      answer: '2023'
    },
    {
      qid: 'q2', 
      question: 'Which venue published the paper on molecular property prediction?',
      answer: 'ICML'
    },
    {
      qid: 'q3',
      question: 'What are the research interests of Dr. Alice Johnson?',
      answer: 'molecular AI, graph transformers'
    }
  ];
  
  console.log(`✅ Created test graph with ${Object.keys(testGraphData.paper).length} papers and ${Object.keys(testGraphData.author).length} authors`);
  
  // Step 4: Initialize tools
  console.log('\n🛠️ 4. Initializing graph tools...');
  
  const nodeTextKeys = {
    paper: 'title',
    author: 'name'
  };
  
  const graphTools = new GraphTools(testGraphData, nodeTextKeys);
  const graphRetriever = new GraphRetriever(graphTools, { 
    model: 'sentence-transformers/all-MiniLM-L6-v2', 
    topK: 3 
  });
  await graphRetriever.initialize();
  
  const executor = new GraphActionExecutor(graphTools, graphRetriever);
  
  console.log('✅ Graph tools initialized');
  
  // Step 5: Set up agent configuration
  console.log('\n🤖 5. Setting up agent...');
  
  const agentConfig = {
    model: providerInfo.model,
    temperature: 0.1,
    maxTokens: 1000,
    maxSteps: 8,
    maxReflections: 2,
    reflexionStrategy: 'None',
    compoundStrategy: 'None',
    dataset: 'test'
  };
  
  const graphDefinition = getGraphDefinition('test');
  const examples = getExamples('test', 'direct');
  
  const agent = new GraphAgent(
    agentConfig,
    modelManager,
    executor,
    'test',
    graphDefinition,
    examples
  );
  
  console.log('✅ Agent configured');
  
  // Step 6: Test reasoning on questions
  console.log('\n🧠 6. Testing agent reasoning...');
  
  let correctAnswers = 0;
  
  for (const qa of testQuestions) {
    console.log(`\n📝 Question ${qa.qid}: "${qa.question}"`);
    console.log(`   Expected answer: "${qa.answer}"`);
    
    try {
      const startTime = Date.now();
      const result = await agent.run(qa.question);
      const endTime = Date.now();
      
      const isCorrect = result.answer.toLowerCase().includes(qa.answer.toLowerCase());
      correctAnswers += isCorrect ? 1 : 0;
      
      const status = isCorrect ? '✅' : '❌';
      console.log(`   ${status} Agent answer: "${result.answer}"`);
      console.log(`   Reasoning steps: ${result.reasoning.length}`);
      console.log(`   Time taken: ${endTime - startTime}ms`);
      
      if (isCorrect) {
        console.log('   ✅ Correct!');
      } else {
        console.log('   ❌ Incorrect');
      }
      
      // Show reasoning trace for first question
      if (qa.qid === 'q1') {
        console.log('\n   📋 Detailed reasoning trace:');
        result.reasoning.forEach((step, index) => {
          console.log(`      Step ${index + 1}:`);
          console.log(`        Thought: ${step.thought}`);
          console.log(`        Action: ${step.action.type}[${step.action.args.join(', ')}]`);
          console.log(`        Observation: ${step.observation}`);
        });
      }
      
    } catch (error) {
      console.log(`   ❌ Error: ${error instanceof Error ? error.message : error}`);
    }
    
    // Small delay between questions
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Step 7: Summary
  console.log('\n📊 7. Results Summary');
  console.log('=' .repeat(50));
  console.log(`Questions answered: ${testQuestions.length}`);
  console.log(`Correct answers: ${correctAnswers}`);
  console.log(`Accuracy: ${((correctAnswers / testQuestions.length) * 100).toFixed(1)}%`);
  console.log(`Model provider: ${providerInfo.provider}`);
  console.log(`Model name: ${providerInfo.model}`);
  
  if (correctAnswers === testQuestions.length) {
    console.log('\n🎉 All tests passed! The integration is working perfectly.');
  } else if (correctAnswers > 0) {
    console.log('\n⚠️  Some tests passed. The integration is partially working.');
  } else {
    console.log('\n❌ No tests passed. There may be issues with the integration.');
  }
  
  console.log('\n✅ Real model integration test completed!');
}

// Run the test
testWithRealModel().catch(error => {
  console.error('Integration test failed:', error);
  process.exit(1);
});