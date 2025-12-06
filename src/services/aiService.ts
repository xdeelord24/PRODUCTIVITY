export interface AIResponse {
  content: string;
  error?: string;
}

export type AIProvider = 'openai' | 'ollama' | 'openrouter' | 'huggingface';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl?: string; // For Ollama custom URL
  model?: string; // Model name for each provider
}

class AIService {
  private config: AIConfig | null = null;

  constructor() {
    this.loadConfig();
  }

  private loadConfig() {
    const saved = localStorage.getItem('aiConfig');
    if (saved) {
      try {
        this.config = JSON.parse(saved);
      } catch {
        this.config = null;
      }
    }

    // Fallback to environment variables for backward compatibility
    if (!this.config) {
      const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
      const ollamaUrl = import.meta.env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434';
      const openrouterKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      const huggingfaceKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;

      if (openaiKey) {
        this.config = {
          provider: 'openai',
          apiKey: openaiKey,
          model: 'gpt-3.5-turbo'
        };
      } else if (openrouterKey) {
        this.config = {
          provider: 'openrouter',
          apiKey: openrouterKey,
          model: 'openai/gpt-3.5-turbo'
        };
      } else if (huggingfaceKey) {
        this.config = {
          provider: 'huggingface',
          apiKey: huggingfaceKey,
          model: 'mistralai/Mistral-7B-Instruct-v0.2'
        };
      } else {
        // Default to Ollama if available
        this.config = {
          provider: 'ollama',
          apiKey: '', // Ollama doesn't require API key
          baseUrl: ollamaUrl,
          model: 'llama2' // Default model
        };
      }
    }
  }

  setConfig(config: AIConfig) {
    this.config = config;
    localStorage.setItem('aiConfig', JSON.stringify(config));
  }

  getConfig(): AIConfig | null {
    return this.config;
  }

  async generateResponse(prompt: string, context?: string): Promise<AIResponse> {
    if (!this.config) {
      return {
        content: "AI features require configuration. Please set up an AI provider in Settings.",
        error: "CONFIG_MISSING"
      };
    }

    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAI(prompt, context);
      case 'ollama':
        return this.callOllama(prompt, context);
      case 'openrouter':
        return this.callOpenRouter(prompt, context);
      case 'huggingface':
        return this.callHuggingFace(prompt, context);
      default:
        return {
          content: "Unknown AI provider",
          error: "UNKNOWN_PROVIDER"
        };
    }
  }

  private async callOpenAI(prompt: string, context?: string): Promise<AIResponse> {
    if (!this.config?.apiKey) {
      return {
        content: "OpenAI API key is required. Please configure it in Settings.",
        error: "API_KEY_MISSING"
      };
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model || 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: context || 'You are a helpful productivity assistant.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          content: `Error: ${error.error?.message || 'Failed to generate response'}`,
          error: "API_ERROR"
        };
      }

      const data = await response.json();
      return {
        content: data.choices[0]?.message?.content || 'No response generated'
      };
    } catch (error) {
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        error: "NETWORK_ERROR"
      };
    }
  }

  private async callOllama(prompt: string, context?: string): Promise<AIResponse> {
    const baseUrl = this.config?.baseUrl || 'http://localhost:11434';
    const model = this.config?.model || 'llama2';

    try {
      const fullPrompt = context 
        ? `${context}\n\nUser: ${prompt}\nAssistant:`
        : prompt;

      const response = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: model,
          prompt: fullPrompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 500
          }
        })
      });

      if (!response.ok) {
        return {
          content: `Error: Ollama server not available. Make sure Ollama is running at ${baseUrl}`,
          error: "API_ERROR"
        };
      }

      const data = await response.json();
      return {
        content: data.response || 'No response generated'
      };
    } catch (error) {
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}. Make sure Ollama is running at ${baseUrl}`,
        error: "NETWORK_ERROR"
      };
    }
  }

  private async callOpenRouter(prompt: string, context?: string): Promise<AIResponse> {
    if (!this.config?.apiKey) {
      return {
        content: "OpenRouter API key is required. Please configure it in Settings.",
        error: "API_KEY_MISSING"
      };
    }

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Productivity Suite'
        },
        body: JSON.stringify({
          model: this.config.model || 'openai/gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: context || 'You are a helpful productivity assistant.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          content: `Error: ${error.error?.message || 'Failed to generate response'}`,
          error: "API_ERROR"
        };
      }

      const data = await response.json();
      return {
        content: data.choices[0]?.message?.content || 'No response generated'
      };
    } catch (error) {
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        error: "NETWORK_ERROR"
      };
    }
  }

  private async callHuggingFace(prompt: string, context?: string): Promise<AIResponse> {
    if (!this.config?.apiKey) {
      return {
        content: "Hugging Face API key is required. Please configure it in Settings.",
        error: "API_KEY_MISSING"
      };
    }

    const model = this.config.model || 'mistralai/Mistral-7B-Instruct-v0.2';
    
    // Format prompt for chat models
    const messages = [];
    if (context) {
      messages.push({ role: 'system', content: context });
    }
    messages.push({ role: 'user', content: prompt });

    try {
      // Try chat completion endpoint first (for chat models)
      let response = await fetch(
        `https://api-inference.huggingface.co/models/${model}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          body: JSON.stringify({
            inputs: messages.length > 1 
              ? messages.map(m => `${m.role === 'system' ? 'System' : 'User'}: ${m.content}`).join('\n\n') + '\n\nAssistant:'
              : prompt,
            parameters: {
              max_new_tokens: 500,
              temperature: 0.7,
              return_full_text: false
            }
          })
        }
      );

      if (!response.ok) {
        if (response.status === 503) {
          // Model is loading, wait and retry once
          await new Promise(resolve => setTimeout(resolve, 10000));
          response = await fetch(
            `https://api-inference.huggingface.co/models/${model}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
              },
              body: JSON.stringify({
                inputs: messages.length > 1 
                  ? messages.map(m => `${m.role === 'system' ? 'System' : 'User'}: ${m.content}`).join('\n\n') + '\n\nAssistant:'
                  : prompt,
                parameters: {
                  max_new_tokens: 500,
                  temperature: 0.7,
                  return_full_text: false
                }
              })
            }
          );
        }
        
        if (!response.ok) {
          const error = await response.json().catch(() => ({ error: 'Unknown error' }));
          return {
            content: `Error: ${error.error || 'Failed to generate response'}. Status: ${response.status}`,
            error: "API_ERROR"
          };
        }
      }

      const data = await response.json();
      
      // Hugging Face returns different formats depending on the model
      let content = '';
      if (Array.isArray(data) && data[0]?.generated_text) {
        content = data[0].generated_text;
        // Clean up the response if it includes the prompt
        if (content.includes(prompt)) {
          content = content.replace(prompt, '').trim();
        }
      } else if (typeof data === 'string') {
        content = data;
      } else if (data[0]?.summary_text) {
        content = data[0].summary_text;
      } else if (data.generated_text) {
        content = data.generated_text;
      } else {
        content = JSON.stringify(data);
      }

      return {
        content: content || 'No response generated'
      };
    } catch (error) {
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        error: "NETWORK_ERROR"
      };
    }
  }

  isAvailable(): boolean {
    return this.config !== null;
  }
}

export const aiService = new AIService();
