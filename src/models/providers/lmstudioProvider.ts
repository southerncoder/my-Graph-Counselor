import { BaseModelProvider, ProviderConfig } from './baseProvider.js';
import { ModelProvider, ModelResponse, ModelConfig } from '../../types/index.js';

export interface LMStudioMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LMStudioRequest {
  model: string;
  messages: LMStudioMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream?: boolean;
  stop?: string[];
}

export interface LMStudioResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
      reasoning_content?: string; // For thinking models
      tool_calls?: any[];
    };
    finish_reason: string;
    logprobs?: any;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  stats?: any;
  system_fingerprint?: string;
}

export interface LMStudioModelsResponse {
  object: string;
  data: Array<{
    id: string;
    object: string;
    created: number;
    owned_by: string;
  }>;
}

export class LMStudioProvider extends BaseModelProvider {
  private baseUrl: string;

  constructor(config: ProviderConfig) {
    super(config, 'lmstudio' as ModelProvider);
    // Strip /completions from the URL if present, as we need to construct different endpoints
    const rawUrl = config.baseUrl || 'http://localhost:1234/v1/completions';
    this.baseUrl = rawUrl.replace(/\/completions$/, '');
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    const mergedConfig = this.mergeConfig(modelConfig);
    
    return this.retryWithBackoff(async () => {
      // First, get available models if no specific model is configured
      let modelName = mergedConfig.model;
      if (!modelName) {
        const availableModels = await this.listModels();
        if (availableModels.length === 0) {
          throw new Error('No models available in LM Studio');
        }
        
        // Prefer chat completion models over embedding models for better responses
        const chatModels = availableModels.filter(m => 
          !m.toLowerCase().includes('embedding') &&
          !m.toLowerCase().includes('embed')
        );
        
        modelName = chatModels.length > 0 ? chatModels[0] : availableModels[0];
        console.log(`Using LM Studio model: ${modelName}${chatModels.length === 0 ? ' (may be embedding model)' : ''}`);
      }

      // Create minimal request to reduce LM Studio warnings
      const request: LMStudioRequest = {
        model: modelName,
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: mergedConfig.temperature || 0.7,
        max_tokens: mergedConfig.maxTokens || 1000
        // Removed optional parameters that may cause LM Studio to log warnings:
        // top_p, frequency_penalty, presence_penalty, stream
      };

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(mergedConfig.timeout || 60000) // LM Studio can be slower
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`LM Studio API error (${response.status}): ${errorText}`);
      }

      const data: LMStudioResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response choices from LM Studio API');
      }

      // Handle different response formats from LM Studio models
      const choice = data.choices[0];
      let content = choice.message.content;
      
      // Many LM Studio models (especially thinking models) put their output in reasoning_content
      // when the response is cut short by max_tokens or when they're reasoning models
      if (!content || content.trim().length === 0) {
        if (choice.message.reasoning_content && choice.message.reasoning_content.trim().length > 0) {
          console.log(`LM Studio: Using reasoning_content from ${modelName} (${choice.message.reasoning_content.length} chars)`);
          content = choice.message.reasoning_content;
        } else {
          throw new Error(`No usable content from LM Studio model ${modelName}. Available fields: ${Object.keys(choice.message)}`);
        }
      }
      const usage = {
        promptTokens: data.usage?.prompt_tokens || Math.ceil(prompt.length / 4),
        completionTokens: data.usage?.completion_tokens || Math.ceil(content.length / 4),
        totalTokens: data.usage?.total_tokens || Math.ceil((prompt.length + content.length) / 4)
      };

      return this.createModelResponse(content, usage);
    });
  }

  // Method to list available models in LM Studio
  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        throw new Error(`Failed to list LM Studio models: ${response.status}`);
      }

      const data: LMStudioModelsResponse = await response.json();
      return data.data?.map(model => model.id) || [];
    } catch (error) {
      console.warn('Could not connect to LM Studio server:', error);
      return [];
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const models = await this.listModels();
      return models.length > 0;
    } catch {
      return false;
    }
  }

  // Method to check server status
  async getServerStatus(): Promise<{ available: boolean; models: string[]; version?: string }> {
    try {
      const models = await this.listModels();
      return {
        available: models.length > 0,
        models: models,
        version: 'LM Studio'
      };
    } catch (error) {
      return {
        available: false,
        models: []
      };
    }
  }
}