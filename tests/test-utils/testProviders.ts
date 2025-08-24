/**
 * Test-only utilities for integration testing
 * This file should NEVER be imported by production code
 */

import { ModelResponse, ModelConfig } from '../src/types/index.js';
import { BaseModelProvider, ProviderConfig } from '../src/models/providers/baseProvider.js';

/**
 * MockProvider implementation for testing ONLY
 * This bypasses the production ModelProviderFactory restrictions
 */
export class TestMockProvider extends BaseModelProvider {
  constructor() {
    super({}, 'mock' as any);
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    // Extract question from prompt for more intelligent responses
    const questionMatch = prompt.match(/Question: (.+?)(?:\n|$)/i);
    const question = questionMatch ? questionMatch[1].toLowerCase() : '';
    
    // Provide context-aware mock responses
    if (question.includes('author') || question.includes('who wrote')) {
      return this.createModelResponse(
        `Thought 1: I need to find information about the author.
Action 1: Retrieve[author]
Observation 1: Found relevant author information
Thought 2: Based on the retrieved information, I can answer the question.
Final Answer: Mock Author Name`,
        { promptTokens: 50, completionTokens: 30, totalTokens: 80 }
      );
    }
    
    if (question.includes('year') || question.includes('when')) {
      return this.createModelResponse(
        `Thought 1: I need to find the year information.
Action 1: Retrieve[year]
Observation 1: Found relevant temporal information
Thought 2: The year information is available.
Final Answer: 2023`,
        { promptTokens: 45, completionTokens: 25, totalTokens: 70 }
      );
    }
    
    if (question.includes('venue') || question.includes('published')) {
      return this.createModelResponse(
        `Thought 1: I need to find venue information.
Action 1: Retrieve[venue]
Observation 1: Found relevant publication venue
Thought 2: The venue information is available.
Final Answer: ICML`,
        { promptTokens: 48, completionTokens: 22, totalTokens: 70 }
      );
    }
    
    if (question.includes('h-index') || question.includes('index')) {
      return this.createModelResponse(
        `Thought 1: I need to find h-index information.
Action 1: Retrieve[h-index]
Observation 1: Found relevant metric information
Thought 2: The h-index information is available.
Final Answer: 18`,
        { promptTokens: 47, completionTokens: 20, totalTokens: 67 }
      );
    }
    
    // Generic response
    return this.createModelResponse(
      `Thought 1: I need to analyze this question: ${question}
Action 1: Retrieve[relevant information]
Observation 1: Found some relevant information
Thought 2: Based on the available information.
Final Answer: Mock response for test purposes`,
      { promptTokens: 40, completionTokens: 35, totalTokens: 75 }
    );
  }
}

/**
 * Create a test-compatible model manager that uses LM Studio if available,
 * otherwise falls back to TestMockProvider
 */
export async function createTestModelManager(): Promise<any> {
  const { ProviderChecker } = await import('../src/utils/providerChecker.js');
  const { ModelManager } = await import('../src/models/index.js');
  
  try {
    // Try to check LM Studio availability
    const lmStatus = await ProviderChecker.checkLMStudio();
    
    if (lmStatus.available && lmStatus.models && lmStatus.models.length > 0) {
      // Use LM Studio if available
      const chatModels = lmStatus.models.filter((m: string) => 
        !m.toLowerCase().includes('thinking') && 
        !m.toLowerCase().includes('reasoning') &&
        !m.toLowerCase().includes('r1') &&
        !m.toLowerCase().includes('embedding') &&
        !m.toLowerCase().includes('embed')
      );
      
      const modelName = chatModels.length > 0 ? chatModels[0] : lmStatus.models[0];
      
      return new ModelManager({
        provider: 'lmstudio' as any,
        model: modelName,
        baseUrl: 'http://localhost:1234/v1'
      });
    } else {
      // LM Studio not available, throw error in production-like scenario
      throw new Error('LM Studio not available and mock provider not allowed in production');
    }
  } catch (error) {
    console.warn('⚠️  LM Studio unavailable, using TestMockProvider for testing');
    
    // Return a mock that behaves like ModelManager
    const mockProvider = new TestMockProvider();
    return {
      async generateResponse(prompt: string, config?: any): Promise<ModelResponse> {
        return await mockProvider.generateResponse(prompt, config);
      },
      getConfig() {
        return { provider: 'mock', model: 'test-mock' };
      },
      getProviderInfo() {
        return { provider: 'mock', model: 'test-mock' };
      }
    };
  }
}

/**
 * Environment check to ensure this is only used in test context
 */
if (process.env.NODE_ENV === 'production') {
  throw new Error('Test utilities cannot be imported in production environment');
}