import { ModelProvider, ModelConfig, ModelResponse } from '../../types/index.js';
import { BaseModelProvider, ProviderConfig } from './baseProvider.js';
import { OpenAIProvider } from './openaiProvider.js';
import { OllamaProvider } from './ollamaProvider.js';
import { LMStudioProvider } from './lmstudioProvider.js';
import { VLLMProvider } from './vllmProvider.js';

export interface ModelProviderStatus {
  provider: ModelProvider;
  available: boolean;
  models: string[];
  error?: string;
}

export class ModelProviderFactory {
  private static providers: Map<ModelProvider, BaseModelProvider> = new Map();

  /**
   * Create a model provider instance
   */
  static createProvider(provider: ModelProvider, config: ProviderConfig): BaseModelProvider {
    switch (provider) {
      case 'openai':
        if (!config.apiKey) {
          throw new Error('OpenAI API key is required');
        }
        return new OpenAIProvider(config as ProviderConfig & { apiKey: string });
      
      case 'ollama':
        return new OllamaProvider(config);
      
      case 'lmstudio':
        return new LMStudioProvider(config);
      
      case 'vllm':
        return new VLLMProvider(config);
      
      case 'mock':
        throw new Error('Mock provider is not available in production. Use only in test environment.');
      
      default:
        throw new Error(`Unsupported model provider: ${provider}`);
    }
  }

  /**
   * Get or create a cached provider instance
   */
  static getProvider(provider: ModelProvider, config: ProviderConfig): BaseModelProvider {
    const key = provider;
    
    if (!this.providers.has(key)) {
      const providerInstance = this.createProvider(provider, config);
      this.providers.set(key, providerInstance);
    }
    
    return this.providers.get(key)!;
  }

  /**
   * Check the status of all available providers
   */
  static async checkAllProviders(): Promise<ModelProviderStatus[]> {
    const results: ModelProviderStatus[] = [];
    
    // Check OpenAI (requires API key)
    try {
      const openaiKey = process.env.OPENAI_API_KEY;
      if (openaiKey) {
        const openai = new OpenAIProvider({ apiKey: openaiKey, model: 'gpt-3.5-turbo' });
        results.push({
          provider: 'openai',
          available: !!openaiKey,
          models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
        });
      } else {
        results.push({
          provider: 'openai',
          available: false,
          models: [],
          error: 'OPENAI_API_KEY not set'
        });
      }
    } catch (error) {
      results.push({
        provider: 'openai',
        available: false,
        models: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Check Ollama
    try {
      const ollama = new OllamaProvider({});
      const available = await ollama.isAvailable();
      const models = available ? await ollama.listModels() : [];
      results.push({
        provider: 'ollama',
        available,
        models,
        error: available ? undefined : 'Ollama server not responding'
      });
    } catch (error) {
      results.push({
        provider: 'ollama',
        available: false,
        models: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Check LM Studio
    try {
      const lmstudio = new LMStudioProvider({});
      const available = await lmstudio.isAvailable();
      const models = available ? await lmstudio.listModels() : [];
      results.push({
        provider: 'lmstudio',
        available,
        models,
        error: available ? undefined : 'LM Studio server not responding'
      });
    } catch (error) {
      results.push({
        provider: 'lmstudio',
        available: false,
        models: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Check vLLM
    try {
      const vllm = new VLLMProvider({});
      const available = await vllm.isAvailable();
      const models = available ? await vllm.listModels() : [];
      results.push({
        provider: 'vllm',
        available,
        models,
        error: available ? undefined : 'vLLM server not responding'
      });
    } catch (error) {
      results.push({
        provider: 'vllm',
        available: false,
        models: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    return results;
  }

  /**
   * Auto-detect the best available provider
   * NOTE: This does not include mock provider - production code only
   */
  static async autoDetectProvider(): Promise<{ provider: ModelProvider; config: ProviderConfig } | null> {
    const statuses = await this.checkAllProviders();
    
    // Priority order: LM Studio -> OpenAI -> Ollama -> vLLM (no mock in production)
    const priorityOrder: ModelProvider[] = ['lmstudio', 'openai', 'ollama', 'vllm'];
    
    for (const provider of priorityOrder) {
      const status = statuses.find(s => s.provider === provider);
      if (status?.available && status.models.length > 0) {
        const config: ProviderConfig = {
          model: status.models[0]
        };
        
        if (provider === 'openai') {
          config.apiKey = process.env.OPENAI_API_KEY;
        }
        
        return { provider, config };
      }
    }
    
    throw new Error('No available model providers found. Please ensure LM Studio, OpenAI, Ollama, or vLLM is running and properly configured.');
  }

  /**
   * Clear provider cache
   */
  static clearCache(): void {
    this.providers.clear();
  }
}

// Simple mock provider for testing ONLY - not available in production
class MockProvider extends BaseModelProvider {
  constructor(config: ProviderConfig) {
    super(config, 'mock' as ModelProvider);
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    // Simple mock response for testing
    const mockContent = `Mock response to: ${prompt.substring(0, 50)}...`;
    
    return this.createModelResponse(mockContent, {
      promptTokens: Math.ceil(prompt.length / 4),
      completionTokens: Math.ceil(mockContent.length / 4),
      totalTokens: Math.ceil((prompt.length + mockContent.length) / 4)
    });
  }
}

// Export MockProvider for testing purposes only
export { MockProvider };