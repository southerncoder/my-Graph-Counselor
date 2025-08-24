/**
 * Utility to check provider availability and provide fallbacks
 */

export interface ProviderStatus {
  available: boolean;
  provider: string;
  endpoint?: string;
  error?: string;
  models?: string[];
}

export class ProviderChecker {
  
  /**
   * Check if LM Studio is running and available
   */
  static async checkLMStudio(baseUrl: string = 'http://localhost:1234'): Promise<ProviderStatus> {
    try {
      const response = await fetch(`${baseUrl}/v1/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      
      if (response.ok) {
        const data = await response.json();
        const hasModels = data.data && Array.isArray(data.data) && data.data.length > 0;
        
        if (hasModels) {
          const models = data.data.map((model: any) => model.id);
          return {
            available: true,
            provider: 'lmstudio',
            endpoint: `${baseUrl}/v1`,
            models: models
          };
        } else {
          return {
            available: false,
            provider: 'lmstudio',
            endpoint: `${baseUrl}/v1`,
            error: 'No models loaded in LM Studio'
          };
        }
      } else {
        return {
          available: false,
          provider: 'lmstudio',
          endpoint: `${baseUrl}/v1`,
          error: `HTTP ${response.status}: ${response.statusText}`
        };
      }
    } catch (error) {
      return {
        available: false,
        provider: 'lmstudio',
        endpoint: `${baseUrl}/v1`,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
  
  /**
   * Check multiple providers in order of preference and return the first available
   * NOTE: Mock provider is only used in test environments when LM Studio explicitly fails
   */
  static async getAvailableProvider(preferences: string[] = ['lmstudio'], forceEnableTestMode: boolean = false): Promise<ProviderStatus> {
    for (const provider of preferences) {
      switch (provider) {
        case 'lmstudio':
        case 'lm-studio':
          const lmStatus = await this.checkLMStudio();
          if (lmStatus.available) {
            return lmStatus;
          }
          break;
        case 'mock':
          if (!forceEnableTestMode) {
            console.warn('Mock provider requested but test mode not enabled. Skipping.');
            break;
          }
          return {
            available: true,
            provider: 'mock'
          };
        default:
          console.warn(`Unknown provider: ${provider}`);
      }
    }
    
    // In production mode, never fallback to mock - throw error instead
    if (!forceEnableTestMode) {
      throw new Error('No available model providers found. Please ensure LM Studio is running and has models loaded.');
    }
    
    // Only fallback to mock in test mode
    console.warn('⚠️  FALLING BACK TO MOCK PROVIDER FOR TESTING ONLY');
    return {
      available: true,
      provider: 'mock'
    };
  }
  
  /**
   * Create a mock provider for testing ONLY
   * This should only be used in test files, never in production code
   */
  static createMockProvider() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Mock provider cannot be used in production environment');
    }
    
    return {
      async generateResponse(prompt: string) {
        // Extract question from prompt for more intelligent responses
        const questionMatch = prompt.match(/Question: (.+?)(?:\n|$)/i);
        const question = questionMatch ? questionMatch[1].toLowerCase() : '';
        
        // Provide context-aware mock responses
        if (question.includes('author') || question.includes('who wrote')) {
          return {
            content: `Thought 1: I need to find information about the author.
Action 1: Retrieve[author]
Observation 1: Found relevant author information
Thought 2: Based on the retrieved information, I can answer the question.
Final Answer: Mock Author Name`,
            finishReason: 'completed',
            usage: { promptTokens: 50, completionTokens: 30, totalTokens: 80 }
          };
        }
        
        if (question.includes('year') || question.includes('when')) {
          return {
            content: `Thought 1: I need to find the year information.
Action 1: Retrieve[year]
Observation 1: Found relevant temporal information
Thought 2: The year information is available.
Final Answer: 2023`,
            finishReason: 'completed',
            usage: { promptTokens: 45, completionTokens: 25, totalTokens: 70 }
          };
        }
        
        // Generic response
        return {
          content: `Thought 1: I need to analyze this question: ${question}
Action 1: Retrieve[relevant information]
Observation 1: Found some relevant information
Thought 2: Based on the available information.
Final Answer: Mock response for test purposes`,
          finishReason: 'completed',
          usage: { promptTokens: 40, completionTokens: 35, totalTokens: 75 }
        };
      },
      
      async getStatus() {
        return { available: true, provider: 'mock' };
      }
    };
  }
  
  /**
   * Print status information with appropriate warnings
   */
  static printProviderStatus(status: ProviderStatus): void {
    if (status.provider === 'mock') {
      console.log('⚠️'.repeat(50));
      console.log('⚠️  WARNING: USING MOCK PROVIDER FOR TESTING ONLY');
      console.log('⚠️  This should NEVER appear in production!');
      console.log('⚠️  LM Studio not available - using deterministic mock responses');
      console.log('⚠️  To use real models:');
      console.log('⚠️    1. Start LM Studio');
      console.log('⚠️    2. Load a model (e.g., Llama 3.1, Mistral, etc.)');
      console.log('⚠️    3. Start the local server (default: localhost:1234)');
      console.log('⚠️  Mock responses are deterministic and for testing only');
      console.log('⚠️'.repeat(50));
    } else if (status.provider === 'lmstudio') {
      console.log('✅ LM Studio detected and available');
      console.log(`   Endpoint: ${status.endpoint}`);
      console.log('   Using real model for integration tests');
    }
    console.log('');
  }
}