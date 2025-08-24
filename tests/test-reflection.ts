/**
 * Simple test for the GraphReflectAgent
 */
import { GraphReflectAgent } from './dist/agents/graphReflectAgent.js';
import { GraphActionExecutor } from './dist/tools/actionExecutor.js';
import { GraphTools } from './dist/tools/graphTools.js';
import { GraphRetriever } from './dist/tools/retriever.js';
import { AgentConfig, ModelConfig } from './dist/types/index.js';

// Create test configuration
const agentConfig: AgentConfig = {
  model: 'test-model',
  temperature: 0.1,
  maxTokens: 1000,
  maxSteps: 5,
  maxReflections: 3,
  reflexionStrategy: 'Reflexion',
  compoundStrategy: 'None',
  dataset: 'amazon'
};

const modelConfig: ModelConfig = {
  provider: 'openai',
  model: 'gpt-3.5-turbo',
  temperature: 0.1,
  maxTokens: 1000
};

// Create mock graph tools
const mockGraphTools = new GraphTools(
  { amazon: { '1': { name: 'Test Product', price: '10.99' } } },
  'amazon'
);

// Create mock retriever  
const mockRetriever = new GraphRetriever(mockGraphTools, {
  model: 'test-model',
  topK: 5
});

// Mock executor
const mockExecutor = new GraphActionExecutor(mockGraphTools, mockRetriever);

// Create reflection agent
const reflectAgent = new GraphReflectAgent(
  agentConfig,
  modelConfig,
  mockExecutor,
  'amazon',
  'Test graph definition',
  'Test examples'
);

// Test basic functionality
async function testReflectionSystem(): Promise<void> {
  console.log('Testing GraphReflectAgent...');
  
  try {
    console.log('Created reflection agent successfully!');
    console.log('Agent config:', agentConfig);
    
    // Test reflection data methods
    const initialReflectionData = reflectAgent.getReflectionData();
    console.log('Initial reflection data:', initialReflectionData);
    
    // Test setting reflection data
    reflectAgent.setReflectionData({
      reflections: ['Test reflection'],
      reflectionsStr: 'Test reflection',
      roundNumber: 2
    });
    
    const updatedReflectionData = reflectAgent.getReflectionData();
    console.log('Updated reflection data:', updatedReflectionData);
    
    // Reset reflections
    reflectAgent.resetReflections();
    const resetReflectionData = reflectAgent.getReflectionData();
    console.log('Reset reflection data:', resetReflectionData);
    
    console.log('✅ Basic reflection system test passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run the test
testReflectionSystem();