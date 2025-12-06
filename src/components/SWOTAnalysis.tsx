import { useState, useEffect } from 'react'
import { Sparkles, Save, Edit2, Trash2 } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'

interface SWOT {
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  threats: string[]
  aiInsights?: string
}

export default function SWOTAnalysis() {
  const [swot, setSwot] = useState<SWOT>({
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  })
  const [editing, setEditing] = useState<{ category: keyof SWOT; index: number } | null>(null)
  const [newItem, setNewItem] = useState({ category: 'strengths' as keyof SWOT, text: '' })
  const [aiInsights, setAiInsights] = useState<string>('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const saved = Storage.get<SWOT>('swotAnalysis', {
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: []
    })
    setSwot(saved)
  }, [])

  const saveSWOT = (updated: SWOT) => {
    setSwot(updated)
    Storage.set('swotAnalysis', updated)
  }

  const addItem = () => {
    if (!newItem.text.trim()) return
    const updated = {
      ...swot,
      [newItem.category]: [...swot[newItem.category], newItem.text]
    }
    saveSWOT(updated)
    setNewItem({ category: 'strengths', text: '' })
  }

  const updateItem = (category: keyof SWOT, index: number, text: string) => {
    const updated = {
      ...swot,
      [category]: swot[category].map((item, i) => i === index ? text : item)
    }
    saveSWOT(updated)
    setEditing(null)
  }

  const deleteItem = (category: keyof SWOT, index: number) => {
    const updated = {
      ...swot,
      [category]: swot[category].filter((_, i) => i !== index)
    }
    saveSWOT(updated)
  }

  const getAIInsights = async () => {
    const hasContent = Object.values(swot).some(arr => arr.length > 0)
    if (!hasContent) {
      alert('Please add some items to your SWOT analysis before getting AI insights.')
      return
    }

    setLoading(true)
    const prompt = `Analyze this personal SWOT analysis:

STRENGTHS:
${swot.strengths.map((s, i) => `${i + 1}. ${s}`).join('\n') || 'None listed'}

WEAKNESSES:
${swot.weaknesses.map((w, i) => `${i + 1}. ${w}`).join('\n') || 'None listed'}

OPPORTUNITIES:
${swot.opportunities.map((o, i) => `${i + 1}. ${o}`).join('\n') || 'None listed'}

THREATS:
${swot.threats.map((t, i) => `${i + 1}. ${t}`).join('\n') || 'None listed'}

Provide:
1. Strategic insights connecting strengths to opportunities
2. Ways to address weaknesses and threats
3. Actionable recommendations for personal growth
4. Potential blind spots or areas to explore further`

    const response = await aiService.generateResponse(
      prompt,
      'You are a strategic advisor and personal development coach. Provide insightful, actionable analysis.'
    )
    setAiInsights(response.content)
    setLoading(false)
  }

  const categories = [
    { key: 'strengths' as const, label: 'Strengths', color: 'green', icon: '💪' },
    { key: 'weaknesses' as const, label: 'Weaknesses', color: 'red', icon: '⚠️' },
    { key: 'opportunities' as const, label: 'Opportunities', color: 'blue', icon: '🚀' },
    { key: 'threats' as const, label: 'Threats', color: 'orange', icon: '🛡️' }
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🧠 SWOT Self-Awareness Sheet</h2>
          <p className="text-gray-600 mt-1">Analyze your strengths, weaknesses, opportunities, and threats</p>
        </div>
        <button
          onClick={getAIInsights}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing...' : 'Get AI Insights'}
        </button>
      </div>

      {aiInsights && (
        <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <h3 className="font-semibold text-primary-900 mb-2">✨ AI Strategic Insights</h3>
          <p className="text-primary-800 whitespace-pre-wrap">{aiInsights}</p>
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Add New Item</h3>
        <div className="flex gap-3">
          <select
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value as keyof SWOT })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {categories.map(cat => (
              <option key={cat.key} value={cat.key}>{cat.label}</option>
            ))}
          </select>
          <input
            type="text"
            value={newItem.text}
            onChange={(e) => setNewItem({ ...newItem, text: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
            placeholder="Enter item..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={addItem}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Add
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((category) => {
          const items = swot[category.key]
          const colorClasses = {
            green: 'bg-green-50 border-green-200',
            red: 'bg-red-50 border-red-200',
            blue: 'bg-blue-50 border-blue-200',
            orange: 'bg-orange-50 border-orange-200'
          }

          return (
            <div
              key={category.key}
              className={`p-4 rounded-lg border-2 ${colorClasses[category.color]}`}
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span>{category.icon}</span>
                {category.label}
              </h3>
              <div className="space-y-2">
                {items.length === 0 ? (
                  <p className="text-gray-500 text-sm italic">No items yet</p>
                ) : (
                  items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 p-2 bg-white rounded border border-gray-200"
                    >
                      {editing?.category === category.key && editing.index === index ? (
                        <input
                          type="text"
                          defaultValue={item}
                          onBlur={(e) => updateItem(category.key, index, e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              updateItem(category.key, index, e.currentTarget.value)
                            }
                          }}
                          autoFocus
                          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        <>
                          <span className="flex-1 text-sm text-gray-800">{item}</span>
                          <div className="flex gap-1">
                            <button
                              onClick={() => setEditing({ category: category.key, index })}
                              className="text-blue-500 hover:text-blue-700"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteItem(category.key, index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

