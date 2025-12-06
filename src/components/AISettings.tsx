import { useState, useEffect } from 'react'
import { Settings, Save, TestTube } from 'lucide-react'
import { aiService, AIConfig, AIProvider } from '../services/aiService'

export default function AISettings() {
  const [config, setConfig] = useState<AIConfig>({
    provider: 'ollama',
    apiKey: '',
    baseUrl: 'http://localhost:11434',
    model: 'llama2'
  })
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<string>('')

  useEffect(() => {
    const saved = aiService.getConfig()
    if (saved) {
      setConfig(saved)
    }
  }, [])

  const providers: { value: AIProvider; label: string; description: string; defaultModel: string }[] = [
    {
      value: 'ollama',
      label: 'Ollama (Local)',
      description: 'Run AI models locally. No API key needed.',
      defaultModel: 'llama2'
    },
    {
      value: 'openai',
      label: 'OpenAI',
      description: 'Use OpenAI GPT models. Requires API key.',
      defaultModel: 'gpt-3.5-turbo'
    },
    {
      value: 'openrouter',
      label: 'OpenRouter',
      description: 'Access multiple AI models through OpenRouter.',
      defaultModel: 'openai/gpt-3.5-turbo'
    },
    {
      value: 'huggingface',
      label: 'Hugging Face',
      description: 'Use Hugging Face inference API.',
      defaultModel: 'mistralai/Mistral-7B-Instruct-v0.2'
    }
  ]

  const selectedProvider = providers.find(p => p.value === config.provider)

  const handleSave = () => {
    aiService.setConfig(config)
    alert('AI configuration saved!')
  }

  const handleProviderChange = (provider: AIProvider) => {
    const providerInfo = providers.find(p => p.value === provider)
    setConfig({
      ...config,
      provider,
      model: providerInfo?.defaultModel || '',
      baseUrl: provider === 'ollama' ? (config.baseUrl || 'http://localhost:11434') : undefined
    })
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult('')
    
    const testConfig = { ...config }
    aiService.setConfig(testConfig)
    
    const response = await aiService.generateResponse(
      'Say "Hello! AI is working correctly." in a friendly way.',
      'You are a helpful assistant.'
    )
    
    setTestResult(response.error ? `❌ Error: ${response.content}` : `✅ ${response.content}`)
    setTesting(false)
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="w-6 h-6 text-primary-600" />
        <h2 className="text-2xl font-bold text-gray-900">AI Settings</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            AI Provider
          </label>
          <select
            value={config.provider}
            onChange={(e) => handleProviderChange(e.target.value as AIProvider)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {providers.map(provider => (
              <option key={provider.value} value={provider.value}>
                {provider.label}
              </option>
            ))}
          </select>
          <p className="text-sm text-gray-500 mt-1">{selectedProvider?.description}</p>
        </div>

        {config.provider === 'ollama' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ollama Base URL
            </label>
            <input
              type="text"
              value={config.baseUrl || 'http://localhost:11434'}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              placeholder="http://localhost:11434"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Default: http://localhost:11434. Change if Ollama is running on a different host/port.
            </p>
          </div>
        )}

        {config.provider !== 'ollama' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="Enter your API key"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              {config.provider === 'openai' && 'Get your key from: https://platform.openai.com/api-keys'}
              {config.provider === 'openrouter' && 'Get your key from: https://openrouter.ai/keys'}
              {config.provider === 'huggingface' && 'Get your key from: https://huggingface.co/settings/tokens'}
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Model Name
          </label>
          <input
            type="text"
            value={config.model || ''}
            onChange={(e) => setConfig({ ...config, model: e.target.value })}
            placeholder={selectedProvider?.defaultModel}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            {config.provider === 'ollama' && 'Common models: llama2, mistral, codellama, phi'}
            {config.provider === 'openai' && 'Examples: gpt-3.5-turbo, gpt-4, gpt-4-turbo-preview'}
            {config.provider === 'openrouter' && 'Examples: openai/gpt-3.5-turbo, anthropic/claude-3-haiku, meta-llama/llama-3-8b-instruct'}
            {config.provider === 'huggingface' && 'Examples: mistralai/Mistral-7B-Instruct-v0.2, meta-llama/Llama-2-7b-chat-hf'}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleTest}
            disabled={testing || (config.provider !== 'ollama' && !config.apiKey)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <TestTube className="w-4 h-4" />
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </div>

        {testResult && (
          <div className={`p-4 rounded-lg border ${
            testResult.startsWith('✅') 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <p className={testResult.startsWith('✅') ? 'text-green-800' : 'text-red-800'}>
              {testResult}
            </p>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">Quick Setup Guides</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <div>
              <strong>Ollama:</strong> Install from{' '}
              <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                ollama.ai
              </a>
              {' '}and run: <code className="bg-gray-200 px-1 rounded">ollama pull llama2</code>
            </div>
            <div>
              <strong>OpenAI:</strong> Get API key from{' '}
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                platform.openai.com
              </a>
            </div>
            <div>
              <strong>OpenRouter:</strong> Get API key from{' '}
              <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                openrouter.ai
              </a>
            </div>
            <div>
              <strong>Hugging Face:</strong> Get API key from{' '}
              <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                huggingface.co
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

