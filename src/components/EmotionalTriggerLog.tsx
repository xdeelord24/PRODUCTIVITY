import { useState, useEffect } from 'react'
import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'
import { format } from 'date-fns'

interface Trigger {
  id: string
  date: string
  situation: string
  emotion: string
  intensity: number
  response: string
  outcome: string
}

export default function EmotionalTriggerLog() {
  const [triggers, setTriggers] = useState<Trigger[]>([])
  const [newTrigger, setNewTrigger] = useState<Partial<Trigger>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    situation: '',
    emotion: '',
    intensity: 5,
    response: '',
    outcome: ''
  })
  const [aiAnalysis, setAiAnalysis] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const emotions = ['Anger', 'Anxiety', 'Sadness', 'Frustration', 'Fear', 'Shame', 'Guilt', 'Jealousy', 'Other']

  useEffect(() => {
    const saved = Storage.get<Trigger[]>('emotionalTriggers', [])
    setTriggers(saved)
  }, [])

  const saveTriggers = (newTriggers: Trigger[]) => {
    setTriggers(newTriggers)
    Storage.set('emotionalTriggers', newTriggers)
  }

  const addTrigger = () => {
    if (!newTrigger.situation || !newTrigger.emotion) return
    const trigger: Trigger = {
      id: Date.now().toString(),
      date: newTrigger.date || format(new Date(), 'yyyy-MM-dd'),
      situation: newTrigger.situation,
      emotion: newTrigger.emotion,
      intensity: newTrigger.intensity || 5,
      response: newTrigger.response || '',
      outcome: newTrigger.outcome || ''
    }
    saveTriggers([...triggers, trigger])
    setNewTrigger({
      date: format(new Date(), 'yyyy-MM-dd'),
      situation: '',
      emotion: '',
      intensity: 5,
      response: '',
      outcome: ''
    })
  }

  const deleteTrigger = (id: string) => {
    saveTriggers(triggers.filter(t => t.id !== id))
  }

  const getAIAnalysis = async () => {
    if (triggers.length === 0) {
      alert('Please add at least one trigger entry before getting AI analysis.')
      return
    }

    setLoading(true)
    const recentTriggers = triggers.slice(-10).map(t => 
      `Date: ${t.date}\nSituation: ${t.situation}\nEmotion: ${t.emotion}\nIntensity: ${t.intensity}/10\nResponse: ${t.response}\nOutcome: ${t.outcome}`
    ).join('\n\n---\n\n')

    const prompt = `Analyze these emotional trigger patterns and provide insights:

${recentTriggers}

Identify:
1. Common patterns or themes
2. Recurring triggers
3. Effective vs ineffective responses
4. Suggestions for emotional regulation and growth`

    const response = await aiService.generateResponse(
      prompt,
      'You are a mental health counselor specializing in emotional regulation. Provide empathetic, insightful analysis.'
    )
    setAiAnalysis(response.content)
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🪞 Emotional Trigger Log</h2>
          <p className="text-gray-600 mt-1">Track and understand your emotional patterns</p>
        </div>
        <button
          onClick={getAIAnalysis}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing...' : 'Get AI Analysis'}
        </button>
      </div>

      {aiAnalysis && (
        <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <h3 className="font-semibold text-primary-900 mb-2">✨ AI Pattern Analysis</h3>
          <p className="text-primary-800 whitespace-pre-wrap">{aiAnalysis}</p>
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Log New Trigger</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="date"
              value={newTrigger.date}
              onChange={(e) => setNewTrigger({ ...newTrigger, date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <select
              value={newTrigger.emotion}
              onChange={(e) => setNewTrigger({ ...newTrigger, emotion: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select emotion</option>
              {emotions.map(emotion => (
                <option key={emotion} value={emotion}>{emotion}</option>
              ))}
            </select>
          </div>
          <textarea
            value={newTrigger.situation}
            onChange={(e) => setNewTrigger({ ...newTrigger, situation: e.target.value })}
            placeholder="What was the situation or trigger?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-20"
          />
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Intensity: {newTrigger.intensity}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={newTrigger.intensity}
              onChange={(e) => setNewTrigger({ ...newTrigger, intensity: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>
          <textarea
            value={newTrigger.response}
            onChange={(e) => setNewTrigger({ ...newTrigger, response: e.target.value })}
            placeholder="How did you respond?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-20"
          />
          <textarea
            value={newTrigger.outcome}
            onChange={(e) => setNewTrigger({ ...newTrigger, outcome: e.target.value })}
            placeholder="What was the outcome?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-20"
          />
          <button
            onClick={addTrigger}
            className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-gray-800 mb-4">Trigger History</h3>
        <div className="space-y-4">
          {triggers.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No triggers logged yet. Add one above!</p>
          ) : (
            triggers.slice().reverse().map((trigger) => (
              <div
                key={trigger.id}
                className="p-4 bg-white border border-gray-200 rounded-lg"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded font-medium">
                        {trigger.emotion}
                      </span>
                      <span className="text-sm text-gray-500">
                        {format(new Date(trigger.date), 'MMM d, yyyy')}
                      </span>
                      <span className="text-sm text-gray-600">
                        Intensity: {trigger.intensity}/10
                      </span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Situation:</span>
                        <span className="text-gray-600 ml-2">{trigger.situation}</span>
                      </div>
                      {trigger.response && (
                        <div>
                          <span className="font-medium text-gray-700">Response:</span>
                          <span className="text-gray-600 ml-2">{trigger.response}</span>
                        </div>
                      )}
                      {trigger.outcome && (
                        <div>
                          <span className="font-medium text-gray-700">Outcome:</span>
                          <span className="text-gray-600 ml-2">{trigger.outcome}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTrigger(trigger.id)}
                    className="ml-4 text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

