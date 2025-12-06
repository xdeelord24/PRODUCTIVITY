import { useState, useEffect } from 'react'
import { Plus, Sparkles, Trash2, CheckCircle, Circle } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'

interface Goal {
  id: string
  title: string
  description: string
  targetDate: string
  progress: number
  completed: boolean
  category: string
}

export default function PersonalDevelopment() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: '',
    description: '',
    targetDate: '',
    progress: 0,
    category: 'Career'
  })
  const [aiGuidance, setAiGuidance] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const categories = ['Career', 'Health', 'Learning', 'Relationships', 'Hobbies', 'Other']

  useEffect(() => {
    const saved = Storage.get<Goal[]>('personalGoals', [])
    setGoals(saved)
  }, [])

  const saveGoals = (newGoals: Goal[]) => {
    setGoals(newGoals)
    Storage.set('personalGoals', newGoals)
  }

  const addGoal = () => {
    if (!newGoal.title) return
    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      description: newGoal.description || '',
      targetDate: newGoal.targetDate || '',
      progress: newGoal.progress || 0,
      completed: false,
      category: newGoal.category || 'Other'
    }
    saveGoals([...goals, goal])
    setNewGoal({ title: '', description: '', targetDate: '', progress: 0, category: 'Career' })
  }

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    saveGoals(goals.map(g => g.id === id ? { ...g, ...updates } : g))
  }

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter(g => g.id !== id))
  }

  const getAIGuidance = async () => {
    setLoading(true)
    const activeGoals = goals.filter(g => !g.completed)
    const completedGoals = goals.filter(g => g.completed)

    const prompt = `Analyze this personal development plan:

Active Goals (${activeGoals.length}):
${activeGoals.map(g => `- ${g.title} (${g.category}): ${g.progress}% progress, target: ${g.targetDate || 'No date'}`).join('\n')}

Completed Goals (${completedGoals.length}):
${completedGoals.map(g => `- ${g.title} (${g.category})`).join('\n')}

Provide 3-5 actionable recommendations for achieving these goals and personal growth.`

    const response = await aiService.generateResponse(
      prompt,
      'You are a personal development coach. Provide motivational, practical guidance.'
    )
    setAiGuidance(response.content)
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🎯 Personal Development Plan</h2>
          <p className="text-gray-600 mt-1">Set goals and track your growth</p>
        </div>
        <button
          onClick={getAIGuidance}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing...' : 'Get AI Guidance'}
        </button>
      </div>

      {aiGuidance && (
        <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <h3 className="font-semibold text-primary-900 mb-2">✨ AI Guidance</h3>
          <p className="text-primary-800 whitespace-pre-wrap">{aiGuidance}</p>
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Add New Goal</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              placeholder="Goal title"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <select
              value={newGoal.category}
              onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <textarea
            value={newGoal.description}
            onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
            placeholder="Goal description"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 h-20"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="date"
              value={newGoal.targetDate}
              onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
              placeholder="Target date"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={addGoal}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Goal
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {goals.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No goals yet. Add one above!</p>
        ) : (
          goals.map((goal) => (
            <div
              key={goal.id}
              className={`p-4 border-2 rounded-lg ${
                goal.completed
                  ? 'bg-green-50 border-green-200'
                  : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <button
                      onClick={() => updateGoal(goal.id, { completed: !goal.completed })}
                      className="mt-1"
                    >
                      {goal.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    <h3 className={`text-lg font-semibold ${
                      goal.completed ? 'line-through text-gray-500' : 'text-gray-900'
                    }`}>
                      {goal.title}
                    </h3>
                    <span className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded">
                      {goal.category}
                    </span>
                  </div>
                  {goal.description && (
                    <p className="text-gray-600 ml-8 mb-2">{goal.description}</p>
                  )}
                  {goal.targetDate && (
                    <p className="text-sm text-gray-500 ml-8">
                      Target: {new Date(goal.targetDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="text-red-500 hover:text-red-700 ml-4"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {!goal.completed && (
                <div className="ml-8">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">Progress</span>
                    <span className="text-sm font-medium text-gray-700">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    {[0, 25, 50, 75, 100].map((value) => (
                      <button
                        key={value}
                        onClick={() => updateGoal(goal.id, { progress: value })}
                        className={`px-2 py-1 text-xs rounded ${
                          goal.progress === value
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {value}%
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

