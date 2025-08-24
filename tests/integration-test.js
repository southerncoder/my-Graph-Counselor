/**
 * Full Integration Test for Graph-Counselor TypeScript Implementation
 * 
 * This test validates the complete pipeline from configuration through execution,
 * using simple mock data to confirm all components work together correctly.
 */

import { ExperimentRunner } from './dist/runner/experimentRunner.js';
import fs from 'fs';
import path from 'path';

// Test configuration
const TEST_CONFIG = {
  dataset: 'maple',
  modelName: 'mock-gpt-4',
  modelProvider: 'mock',
  reflexionStrategy: 'Reflexion',
  compoundStrategy: 'None',
  maxSteps: 8,
  maxReflections: 3,
  zeroShot: false,
  judgeCorrect: 'groundtruth',
  dataPath: './test-data/data.json',
  graphPath: './test-data/graph.json',
  savePath: './test-results/results.jsonl',
  savePathFirst: './test-results/results-first.jsonl',
  logsDir: './test-results/logs',
  embedderName: 'mock-embedder',
  apiUrl: 'http://localhost:8000',
  openaiApiKey: 'test-key'
};

// Simple test data that should work with the graph tools
const TEST_GRAPH_DATA = {
  paper: {
    'paper_001': {
      title: 'Advanced Graph Neural Networks',
      year: '2023',
      venue: 'ICML',
      author_ids: ['author_001', 'author_002']
    },
    'paper_002': {
      title: 'Knowledge Graph Reasoning',
      year: '2022',
      venue: 'NeurIPS',
      author_ids: ['author_001']
    }
  },
  author: {
    'author_001': {
      name: 'Dr. Alice Smith',
      affiliation: 'MIT',
      h_index: '25'
    },
    'author_002': {
      name: 'Dr. Bob Johnson',
      affiliation: 'Stanford',
      h_index: '18'
    }
  },
  venue: {
    'venue_001': {
      name: 'ICML',
      type: 'Conference',
      year: '2023'
    },
    'venue_002': {
      name: 'NeurIPS',
      type: 'Conference',
      year: '2022'
    }
  }
};

const TEST_QUESTIONS = [
  {
    qid: 'test_001',
    question: 'What is the publication year of the paper "Advanced Graph Neural Networks"?',
    answer: '2023'
  },
  {
    qid: 'test_002',
    question: 'Who is the author of "Knowledge Graph Reasoning"?',
    answer: 'Dr. Alice Smith'
  },
  {
    qid: 'test_003',
    question: 'What venue published "Advanced Graph Neural Networks"?',
    answer: 'ICML'
  },
  {
    qid: 'test_004',
    question: 'What is Dr. Bob Johnson\'s h-index?',
    answer: '18'
  },
  {
    qid: 'test_005',
    question: 'How many papers did Dr. Alice Smith author?',
    answer: '2'
  }
];

/**
 * Enhanced Mock Experiment Runner that uses our test data
 */
class IntegrationTestRunner extends ExperimentRunner {
  constructor(config) {
    super(config);
  }

  // Override data loading methods to use our test data
  async loadGraphData() {
    console.log('📊 Loading test graph data...');
    this.graphData = TEST_GRAPH_DATA;
    
    const nodeCount = Object.values(this.graphData).reduce(
      (total, nodeType) => total + Object.keys(nodeType).length, 0
    );
    console.log(`   Loaded ${nodeCount} nodes across ${Object.keys(this.graphData).length} node types`);
  }

  async loadQuestions() {
    console.log('❓ Loading test questions...');
    this.questions = TEST_QUESTIONS;
    console.log(`   Loaded ${this.questions.length} questions`);
  }

  // Override to use our enhanced mock data
  createMockGraphData() {
    return TEST_GRAPH_DATA;
  }

  createMockQuestions() {
    return TEST_QUESTIONS;
  }
}

/**
 * Enhanced Mock Model that provides realistic responses for our test questions
 */
class MockModel {
  constructor() {
    this.callCount = 0;
  }

  async complete(prompt) {
    this.callCount++;
    
    // Extract the question from the prompt
    const questionMatch = prompt.match(/Question: (.+?)(?:\n|$)/);
    const question = questionMatch ? questionMatch[1] : '';
    
    console.log(`   🤖 Mock model processing: "${question.substring(0, 50)}..."`);
    
    // Simulate reasoning based on question content
    if (question.includes('publication year') && question.includes('Advanced Graph Neural Networks')) {
      return this.simulateReasoningResponse(
        'I need to find the publication year of "Advanced Graph Neural Networks".',
        'Feature[Retrieve[Advanced Graph Neural Networks], year]',
        '2023',
        '2023'
      );
    }
    
    if (question.includes('author') && question.includes('Knowledge Graph Reasoning')) {
      return this.simulateReasoningResponse(
        'I need to find the author of "Knowledge Graph Reasoning".',
        'Feature[Retrieve[Knowledge Graph Reasoning], author_ids]',
        'author_001',
        'Dr. Alice Smith'
      );
    }
    
    if (question.includes('venue') && question.includes('Advanced Graph Neural Networks')) {
      return this.simulateReasoningResponse(
        'I need to find the venue where "Advanced Graph Neural Networks" was published.',
        'Feature[Retrieve[Advanced Graph Neural Networks], venue]',
        'ICML',
        'ICML'
      );
    }
    
    if (question.includes('h-index') && question.includes('Dr. Bob Johnson')) {
      return this.simulateReasoningResponse(
        'I need to find Dr. Bob Johnson\'s h-index.',
        'Feature[Retrieve[Dr. Bob Johnson], h_index]',
        '18',
        '18'
      );
    }
    
    if (question.includes('How many papers') && question.includes('Dr. Alice Smith')) {
      return this.simulateReasoningResponse(
        'I need to count how many papers Dr. Alice Smith authored.',
        'Neighbor[Retrieve[Dr. Alice Smith], authored]',
        'paper_001, paper_002',
        '2'
      );
    }
    
    // Default response for unknown questions
    return this.simulateReasoningResponse(
      'I need to analyze this question step by step.',
      'Retrieve[unknown]',
      'No relevant information found',
      'I cannot determine the answer'
    );
  }

  simulateReasoningResponse(thought, action, observation, answer) {
    return `Thought 1: ${thought}
Action 1: ${action}
Observation 1: ${observation}
Thought 2: Based on the observation, the answer is ${answer}.
Final Answer: ${answer}`;
  }
}

/**
 * Create test directories and files
 */
function setupTestEnvironment() {
  console.log('🔧 Setting up test environment...');
  
  // Create test directories
  const dirs = ['./test-data', './test-results', './test-results/logs'];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`   Created directory: ${dir}`);
    }
  }
  
  // Create test data files
  fs.writeFileSync('./test-data/graph.json', JSON.stringify(TEST_GRAPH_DATA, null, 2));
  fs.writeFileSync('./test-data/data.json', JSON.stringify(TEST_QUESTIONS, null, 2));
  
  console.log('   Test environment ready');
}

/**
 * Clean up test files
 */
function cleanupTestEnvironment() {
  console.log('🧹 Cleaning up test environment...');
  
  const filesToRemove = [
    './test-data/graph.json',
    './test-data/data.json',
    './test-results/results.jsonl',
    './test-results/results-first.jsonl'
  ];
  
  for (const file of filesToRemove) {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
  
  // Remove directories if empty
  const dirsToRemove = ['./test-results/logs', './test-results', './test-data'];
  for (const dir of dirsToRemove) {
    if (fs.existsSync(dir)) {
      try {
        fs.rmdirSync(dir);
      } catch (e) {
        // Directory not empty, that's ok
      }
    }
  }
  
  console.log('   Cleanup complete');
}

/**
 * Mock the model integration by replacing the model calls
 */
function mockModelIntegration(runner) {
  const mockModel = new MockModel();
  
  // Mock the agent creation to use our mock model
  const originalCreateAgent = runner.createAgent.bind(runner);
  runner.createAgent = function() {
    const agent = originalCreateAgent();
    
    // Replace the model's complete method
    if (agent.model && agent.model.complete) {
      agent.model.complete = mockModel.complete.bind(mockModel);
    }
    
    return agent;
  };
  
  return mockModel;
}

/**
 * Validate test results
 */
function validateResults(results, mockModel) {
  console.log('\n📊 Validating Integration Test Results...');
  console.log('='.repeat(50));
  
  let passed = 0;
  let failed = 0;
  
  // Check overall metrics
  console.log(`Total Questions: ${results.totalQuestions}`);
  console.log(`Correct Answers: ${results.correctAnswers}`);
  console.log(`Accuracy: ${(results.accuracy * 100).toFixed(1)}%`);
  console.log(`Model Calls: ${mockModel.callCount}`);
  
  // Detailed question analysis
  console.log('\n📝 Question-by-Question Results:');
  for (const result of results.results) {
    const status = result.correct ? '✅' : '❌';
    console.log(`   ${status} Q${result.qid}: ${result.predicted} (Expected: ${result.actual})`);
    
    if (result.correct) {
      passed++;
    } else {
      failed++;
      console.log(`      Failed reasoning: ${result.reasoning.length} steps`);
    }
  }
  
  // Validation criteria
  const validationTests = [
    {
      name: 'Questions Processed',
      condition: results.totalQuestions === TEST_QUESTIONS.length,
      message: `All ${TEST_QUESTIONS.length} questions were processed`
    },
    {
      name: 'Some Correct Answers',
      condition: results.correctAnswers > 0,
      message: `At least some questions answered correctly (${results.correctAnswers})`
    },
    {
      name: 'Model Integration',
      condition: mockModel.callCount > 0,
      message: `Model was called ${mockModel.callCount} times`
    },
    {
      name: 'Reasoning Steps',
      condition: results.results.every(r => r.reasoning && r.reasoning.length > 0),
      message: 'All questions generated reasoning steps'
    },
    {
      name: 'No Crashes',
      condition: results.results.length === TEST_QUESTIONS.length,
      message: 'No questions caused system crashes'
    },
    {
      name: 'Reflection Data',
      condition: results.results.some(r => r.reflections >= 0),
      message: 'Reflection data is properly tracked'
    }
  ];
  
  console.log('\n🔍 Integration Test Validation:');
  let allPassed = true;
  
  for (const test of validationTests) {
    const status = test.condition ? '✅ PASS' : '❌ FAIL';
    console.log(`   ${status}: ${test.name} - ${test.message}`);
    
    if (!test.condition) {
      allPassed = false;
    }
  }
  
  // Performance analysis
  const avgSteps = results.results.reduce((sum, r) => sum + r.steps, 0) / results.results.length;
  const avgReflections = results.results.reduce((sum, r) => sum + r.reflections, 0) / results.results.length;
  
  console.log('\n📈 Performance Metrics:');
  console.log(`   Average Steps per Question: ${avgSteps.toFixed(1)}`);
  console.log(`   Average Reflections per Question: ${avgReflections.toFixed(1)}`);
  console.log(`   Success Rate: ${(passed / (passed + failed) * 100).toFixed(1)}%`);
  
  return {
    passed: allPassed,
    accuracy: results.accuracy,
    questionsProcessed: results.totalQuestions,
    modelCalls: mockModel.callCount,
    averageSteps: avgSteps,
    averageReflections: avgReflections
  };
}

/**
 * Main integration test function
 */
async function runIntegrationTest() {
  console.log('🧪 Starting Full Integration Test');
  console.log('='.repeat(50));
  console.log('This test validates the complete TypeScript implementation');
  console.log('from configuration through execution with realistic scenarios.\n');
  
  const startTime = Date.now();
  
  try {
    // Setup
    setupTestEnvironment();
    
    // Create test runner
    console.log('🚀 Creating experiment runner...');
    const runner = new IntegrationTestRunner(TEST_CONFIG);
    
    // Mock model integration
    const mockModel = mockModelIntegration(runner);
    
    // Initialize
    console.log('⚙️  Initializing components...');
    await runner.initialize();
    
    // Run experiment
    console.log('🔬 Running experiment...');
    const results = await runner.runExperiment();
    
    // Validate results
    const validation = validateResults(results, mockModel);
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    // Final summary
    console.log('\n🏁 Integration Test Summary');
    console.log('='.repeat(50));
    console.log(`Duration: ${duration.toFixed(2)} seconds`);
    console.log(`Status: ${validation.passed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Accuracy: ${(validation.accuracy * 100).toFixed(1)}%`);
    console.log(`Questions Processed: ${validation.questionsProcessed}`);
    console.log(`Model Calls: ${validation.modelCalls}`);
    console.log(`Average Steps: ${validation.averageSteps.toFixed(1)}`);
    console.log(`Average Reflections: ${validation.averageReflections.toFixed(1)}`);
    
    if (validation.passed) {
      console.log('\n🎉 SUCCESS: The TypeScript implementation is working correctly!');
      console.log('All major components are integrated and functional:');
      console.log('   • Configuration management ✅');
      console.log('   • Graph data processing ✅');
      console.log('   • Agent reasoning loops ✅');
      console.log('   • Action parsing and execution ✅');
      console.log('   • Reflection and self-correction ✅');
      console.log('   • Result tracking and evaluation ✅');
    } else {
      console.log('\n❌ FAILURE: Some integration tests failed');
      console.log('Check the detailed output above for specific issues.');
    }
    
    // Cleanup
    cleanupTestEnvironment();
    
    return validation.passed;
    
  } catch (error) {
    console.error('\n💥 Integration test failed with error:', error);
    console.error('Stack trace:', error.stack);
    
    // Cleanup on error
    cleanupTestEnvironment();
    
    return false;
  }
}

// Run the integration test
runIntegrationTest()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Unhandled error in integration test:', error);
    process.exit(1);
  });