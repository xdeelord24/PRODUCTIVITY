import { useState, useEffect } from 'react'
import { Sparkles, Save } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'
import { format } from 'date-fns'

interface Reflection {
  id: string
  date: string
  gratitude: string
  achievements: string
  challenges: string
  lessons: string
  mood: number
  aiInsights?: string
}

export default function DailyReflection() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [reflection, setReflection] = useState<Reflection>({
    id: today,
    date: today,
    gratitude: '',
    achievements: '',
    challenges: '',
    lessons: '',
    mood: 5
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const saved = Storage.get<Reflection | null>(`reflection-${today}`, null)
    if (saved) {
      setReflection(saved)
    }
  }, [today])

  const saveReflection = () => {
    Storage.set(`reflection-${today}`, reflection)
    alert('Reflection saved!')
  }

  const getAIInsights = async () => {
    if (!reflection.gratitude && !reflection.achievements && !reflection.challenges) {
      alert('Please fill in at least one field before getting AI insights.')
      return
    }

    setLoading(true)
    const prompt = `Analyze this daily reflection and provide insights:
    
Gratitude: ${reflection.gratitude || 'Not provided'}
Achievements: ${reflection.achievements || 'Not provided'}
Challenges: ${reflection.challenges || 'Not provided'}
Lessons Learned: ${reflection.lessons || 'Not provided'}
Mood (1-10): ${reflection.mood}

Provide 2-3 thoughtful insights and suggestions for growth.`

    const response = await aiService.generateResponse(
      prompt,
      'You are a mindfulness and personal growth coach. Provide empathetic, insightful feedback.'
    )

    setReflection({ ...reflection, aiInsights: response.content })
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">📖 Daily Reflection Journal</h2>
          <p className="text-gray-600 mt-1">Reflect on your day and gain insights</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={getAIInsights}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Analyzing...' : 'Get AI Insights'}
          </button>
          <button
            onClick={saveReflection}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Date: {format(new Date(reflection.date), 'MMMM d, yyyy')}
        </label>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mood (1-10): {reflection.mood}
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={reflection.mood}
          onChange={(e) => setReflection({ ...reflection, mood: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What are you grateful for today?
          </label>
          <textarea
            value={reflection.gratitude}
            onChange={(e) => setReflection({ ...reflection, gratitude: e.target.value })}
            placeholder="List 3 things you're grateful for..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-24"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What did you achieve today?
          </label>
          <textarea
            value={reflection.achievements}
            onChange={(e) => setReflection({ ...reflection, achievements: e.target.value })}
            placeholder="What accomplishments made you proud?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-24"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What challenges did you face?
          </label>
          <textarea
            value={reflection.challenges}
            onChange={(e) => setReflection({ ...reflection, challenges: e.target.value })}
            placeholder="What obstacles or difficulties did you encounter?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-24"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What did you learn today?
          </label>
          <textarea
            value={reflection.lessons}
            onChange={(e) => setReflection({ ...reflection, lessons: e.target.value })}
            placeholder="What insights or lessons will you carry forward?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-24"
          />
        </div>

        {reflection.aiInsights && (
          <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <h3 className="font-semibold text-primary-900 mb-2">✨ AI Insights</h3>
            <p className="text-primary-800 whitespace-pre-wrap">{reflection.aiInsights}</p>
          </div>
        )}
      </div>
    </div>
  )
}

