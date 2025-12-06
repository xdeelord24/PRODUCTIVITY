import { useState, useEffect } from 'react'
import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'

interface Task {
  id: string
  text: string
  day: string
  completed: boolean
}

export default function WeeklyPlanner() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState({ text: '', day: format(new Date(), 'yyyy-MM-dd') })
  const [aiSuggestions, setAiSuggestions] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => {
    const saved = Storage.get<Task[]>('weeklyPlanner', [])
    setTasks(saved)
  }, [])

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks)
    Storage.set('weeklyPlanner', newTasks)
  }

  const addTask = () => {
    if (!newTask.text.trim()) return
    const task: Task = {
      id: Date.now().toString(),
      text: newTask.text,
      day: newTask.day,
      completed: false
    }
    saveTasks([...tasks, task])
    setNewTask({ text: '', day: format(new Date(), 'yyyy-MM-dd') })
  }

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id))
  }

  const getAISuggestions = async () => {
    setLoading(true)
    const taskSummary = tasks.map(t => `${t.completed ? '[✓]' : '[ ]'} ${t.text}`).join('\n')
    const prompt = `Based on this weekly plan, provide 3-5 helpful suggestions for improving productivity and time management:\n\n${taskSummary}`
    
    const response = await aiService.generateResponse(
      prompt,
      'You are a productivity expert. Provide concise, actionable suggestions.'
    )
    setAiSuggestions(response.content)
    setLoading(false)
  }

  const getTasksForDay = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    return tasks.filter(t => t.day === dayStr)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">📅 Weekly Planner</h2>
          <p className="text-gray-600 mt-1">Plan your week and stay organized</p>
        </div>
        <button
          onClick={getAISuggestions}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Generating...' : 'Get AI Suggestions'}
        </button>
      </div>

      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTask.text}
          onChange={(e) => setNewTask({ ...newTask, text: e.target.value })}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="date"
          value={newTask.day}
          onChange={(e) => setNewTask({ ...newTask, day: e.target.value })}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          onClick={addTask}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {aiSuggestions && (
        <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <h3 className="font-semibold text-primary-900 mb-2">✨ AI Suggestions</h3>
          <p className="text-primary-800 whitespace-pre-wrap">{aiSuggestions}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDays.map((day) => {
          const dayTasks = getTasksForDay(day)
          const isToday = isSameDay(day, new Date())
          
          return (
            <div
              key={format(day, 'yyyy-MM-dd')}
              className={`p-4 rounded-lg border-2 ${
                isToday ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="font-semibold text-gray-800 mb-2">
                {format(day, 'EEE')}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                {format(day, 'MMM d')}
              </div>
              <div className="space-y-2">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-2 p-2 bg-white rounded border border-gray-200"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="mt-1"
                    />
                    <span
                      className={`flex-1 text-sm ${
                        task.completed ? 'line-through text-gray-500' : 'text-gray-800'
                      }`}
                    >
                      {task.text}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

