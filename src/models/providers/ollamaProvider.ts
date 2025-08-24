import { BaseModelProvider, ProviderConfig } from './baseProvider.js';
import { ModelProvider, ModelResponse, ModelConfig } from '../../types/index.js';

export interface OllamaRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
    repeat_penalty?: number;
    seed?: number;
  };
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export class OllamaProvider extends BaseModelProvider {
  private baseUrl: string;

  constructor(config: ProviderConfig) {
    super(config, 'ollama' as ModelProvider);
    this.baseUrl = config.baseUrl || 'http://localhost:11434';
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    const mergedConfig = this.mergeConfig(modelConfig);
    
    return this.retryWithBackoff(async () => {
      const request: OllamaRequest = {
        model: mergedConfig.model || 'llama2',
        prompt: prompt,
        stream: false,
        options: {
          temperature: mergedConfig.temperature,
          top_p: mergedConfig.topP,
          num_predict: mergedConfig.maxTokens,
          repeat_penalty: 1.0 + (mergedConfig.frequencyPenalty || 0)
        }
      };

      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(mergedConfig.timeout || 60000) // Ollama can be slower
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error (${response.status}): ${errorText}`);
      }

      const data: OllamaResponse = await response.json();
      
      if (!data.response) {
        throw new Error('No response content from Ollama API');
      }

      // Estimate token usage (Ollama doesn't provide exact counts)
      const estimatedPromptTokens = Math.ceil(prompt.length / 4);
      const estimatedCompletionTokens = Math.ceil(data.response.length / 4);
      const usage = {
        promptTokens: data.prompt_eval_count || estimatedPromptTokens,
        completionTokens: data.eval_count || estimatedCompletionTokens,
        totalTokens: (data.prompt_eval_count || estimatedPromptTokens) + (data.eval_count || estimatedCompletionTokens)
      };

      return this.createModelResponse(data.response, usage);
    });
  }

  // Additional method to check if Ollama is running and list available models
  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        throw new Error(`Failed to list Ollama models: ${response.status}`);
      }

      const data = await response.json();
      return data.models?.map((model: any) => model.name) || [];
    } catch (error) {
      console.warn('Could not connect to Ollama server:', error);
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
}