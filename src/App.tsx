import { useState } from 'react'
import { Calendar, BookOpen, DollarSign, Target, Heart, Brain, Settings } from 'lucide-react'
import WeeklyPlanner from './components/WeeklyPlanner'
import DailyReflection from './components/DailyReflection'
import BudgetTracker from './components/BudgetTracker'
import PersonalDevelopment from './components/PersonalDevelopment'
import EmotionalTriggerLog from './components/EmotionalTriggerLog'
import SWOTAnalysis from './components/SWOTAnalysis'
import AISettings from './components/AISettings'

type Tool = 'planner' | 'journal' | 'budget' | 'development' | 'triggers' | 'swot' | 'settings'

const tools = [
  { id: 'planner' as Tool, name: 'Weekly Planner', icon: Calendar, emoji: '📅' },
  { id: 'journal' as Tool, name: 'Daily Reflection', icon: BookOpen, emoji: '📖' },
  { id: 'budget' as Tool, name: 'Budget Tracker', icon: DollarSign, emoji: '💰' },
  { id: 'development' as Tool, name: 'Personal Development', icon: Target, emoji: '🎯' },
  { id: 'triggers' as Tool, name: 'Emotional Triggers', icon: Heart, emoji: '🪞' },
  { id: 'swot' as Tool, name: 'SWOT Analysis', icon: Brain, emoji: '🧠' },
]

function App() {
  const [activeTool, setActiveTool] = useState<Tool>('planner')

  const renderTool = () => {
    switch (activeTool) {
      case 'planner':
        return <WeeklyPlanner />
      case 'journal':
        return <DailyReflection />
      case 'budget':
        return <BudgetTracker />
      case 'development':
        return <PersonalDevelopment />
      case 'triggers':
        return <EmotionalTriggerLog />
      case 'swot':
        return <SWOTAnalysis />
      case 'settings':
        return <AISettings />
      default:
        return <WeeklyPlanner />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Productivity Suite
          </h1>
          <p className="text-gray-600">AI-Powered Personal Productivity Tools</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <nav className="bg-white rounded-lg shadow-md p-4 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Tools</h2>
              <ul className="space-y-2">
                {tools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <li key={tool.id}>
                      <button
                        onClick={() => setActiveTool(tool.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                          activeTool === tool.id
                            ? 'bg-primary-600 text-white shadow-md'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <span className="text-xl">{tool.emoji}</span>
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{tool.name}</span>
                      </button>
                    </li>
                  )
                })}
                <li className="pt-2 border-t border-gray-200">
                  <button
                    onClick={() => setActiveTool('settings')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      activeTool === 'settings'
                        ? 'bg-primary-600 text-white shadow-md'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                    <span className="font-medium">AI Settings</span>
                  </button>
                </li>
              </ul>
            </nav>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              {renderTool()}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default App

