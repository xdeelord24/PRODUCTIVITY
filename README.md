# Productivity Suite - AI-Powered Tools

A comprehensive productivity application featuring six integrated tools with AI capabilities:

1. 📅 **Weekly Planner** - Plan and organize your week with AI suggestions
2. 📖 **Daily Reflection Journal** - Reflect on your day with AI insights
3. 💰 **Financial Budget Tracker** - Track expenses and get AI-powered financial advice
4. 🎯 **Personal Development Plan** - Set goals and track progress with AI guidance
5. 🪞 **Emotional Trigger Log** - Identify patterns in emotional responses with AI analysis
6. 🧠 **SWOT Self-Awareness Sheet** - Analyze strengths, weaknesses, opportunities, and threats with AI

## Features

- Beautiful, modern UI with Tailwind CSS
- AI-powered insights and suggestions
- Local data persistence
- Responsive design
- TypeScript for type safety

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up your OpenAI API key (optional, for AI features):
   - Create a `.env` file in the root directory
   - Add: `VITE_OPENAI_API_KEY=your_api_key_here`

3. Run the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## AI Integration

The app supports multiple AI providers for maximum flexibility:

### Supported Providers

1. **Ollama (Local)** - Run AI models locally on your machine
   - No API key required
   - Free and private
   - Install from [ollama.ai](https://ollama.ai)
   - Default models: llama2, mistral, codellama, phi

2. **OpenAI** - Use GPT models from OpenAI
   - Requires API key from [platform.openai.com](https://platform.openai.com/api-keys)
   - Models: gpt-3.5-turbo, gpt-4, gpt-4-turbo-preview

3. **OpenRouter** - Access multiple AI models through one API
   - Requires API key from [openrouter.ai](https://openrouter.ai/keys)
   - Supports: OpenAI, Anthropic, Meta, and many other models
   - Models: openai/gpt-3.5-turbo, anthropic/claude-3-haiku, meta-llama/llama-3-8b-instruct

4. **Hugging Face** - Use Hugging Face inference API
   - Requires API key from [huggingface.co](https://huggingface.co/settings/tokens)
   - Models: mistralai/Mistral-7B-Instruct-v0.2, meta-llama/Llama-2-7b-chat-hf

### Configuration

Configure your AI provider in the **AI Settings** section (accessible from the sidebar):
- Select your preferred provider
- Enter API key (if required)
- Set model name
- Test the connection

### Environment Variables (Optional)

You can also set up providers via environment variables in `.env`:

```env
# OpenAI
VITE_OPENAI_API_KEY=your_key_here

# OpenRouter
VITE_OPENROUTER_API_KEY=your_key_here

# Hugging Face
VITE_HUGGINGFACE_API_KEY=your_key_here

# Ollama (custom URL, default is http://localhost:11434)
VITE_OLLAMA_BASE_URL=http://localhost:11434
```

### AI Features

With any configured provider, you can:
- Get AI suggestions for weekly planning
- Receive insights on daily reflections
- Get financial advice and budget recommendations
- Receive guidance on personal development
- Analyze emotional patterns
- Get SWOT analysis insights

Note: The app works without AI configuration, but AI features will be disabled until you set up a provider.

