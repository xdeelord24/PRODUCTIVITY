import { useState, useEffect } from 'react'
import { Plus, Sparkles, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { Storage } from '../utils/storage'
import { aiService } from '../services/aiService'
import { format } from 'date-fns'

interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  category: string
  type: 'income' | 'expense'
}

export default function BudgetTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budget, setBudget] = useState(0)
  const [newTransaction, setNewTransaction] = useState<Partial<Transaction>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    amount: 0,
    category: 'Other',
    type: 'expense'
  })
  const [aiAdvice, setAiAdvice] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other']

  useEffect(() => {
    const savedTransactions = Storage.get<Transaction[]>('budgetTransactions', [])
    const savedBudget = Storage.get<number>('monthlyBudget', 0)
    setTransactions(savedTransactions)
    setBudget(savedBudget)
  }, [])

  const saveData = () => {
    Storage.set('budgetTransactions', transactions)
    Storage.set('monthlyBudget', budget)
  }

  const addTransaction = () => {
    if (!newTransaction.description || !newTransaction.amount) return
    const transaction: Transaction = {
      id: Date.now().toString(),
      date: newTransaction.date || format(new Date(), 'yyyy-MM-dd'),
      description: newTransaction.description,
      amount: Number(newTransaction.amount),
      category: newTransaction.category || 'Other',
      type: newTransaction.type || 'expense'
    }
    const updated = [...transactions, transaction]
    setTransactions(updated)
    Storage.set('budgetTransactions', updated)
    setNewTransaction({
      date: format(new Date(), 'yyyy-MM-dd'),
      description: '',
      amount: 0,
      category: 'Other',
      type: 'expense'
    })
  }

  const deleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id)
    setTransactions(updated)
    Storage.set('budgetTransactions', updated)
  }

  const getAIAdvice = async () => {
    setLoading(true)
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    const balance = totalIncome - totalExpenses

    const categoryBreakdown = categories.map(cat => {
      const amount = transactions
        .filter(t => t.category === cat && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)
      return `${cat}: $${amount.toFixed(2)}`
    }).join('\n')

    const prompt = `Analyze this financial data and provide budgeting advice:

Monthly Budget: $${budget.toFixed(2)}
Total Income: $${totalIncome.toFixed(2)}
Total Expenses: $${totalExpenses.toFixed(2)}
Balance: $${balance.toFixed(2)}

Expense Breakdown:
${categoryBreakdown}

Provide 3-5 actionable recommendations for better financial management.`

    const response = await aiService.generateResponse(
      prompt,
      'You are a financial advisor. Provide practical, actionable budgeting advice.'
    )
    setAiAdvice(response.content)
    setLoading(false)
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
  const balance = totalIncome - totalExpenses

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">💰 Financial Budget Tracker</h2>
          <p className="text-gray-600 mt-1">Track your income and expenses</p>
        </div>
        <button
          onClick={getAIAdvice}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing...' : 'Get AI Advice'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-sm text-green-700 mb-1">Monthly Budget</div>
          <div className="text-2xl font-bold text-green-900">
            ${budget.toFixed(2)}
          </div>
          <input
            type="number"
            value={budget}
            onChange={(e) => {
              setBudget(Number(e.target.value))
              Storage.set('monthlyBudget', Number(e.target.value))
            }}
            placeholder="Set budget"
            className="mt-2 w-full px-2 py-1 border border-green-300 rounded text-sm"
          />
        </div>
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-sm text-blue-700 mb-1">Total Income</div>
          <div className="text-2xl font-bold text-blue-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            ${totalIncome.toFixed(2)}
          </div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="text-sm text-red-700 mb-1">Total Expenses</div>
          <div className="text-2xl font-bold text-red-900 flex items-center gap-2">
            <TrendingDown className="w-5 h-5" />
            ${totalExpenses.toFixed(2)}
          </div>
        </div>
        <div className={`p-4 rounded-lg border ${
          balance >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
        }`}>
          <div className={`text-sm mb-1 ${balance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
            Balance
          </div>
          <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-900' : 'text-red-900'}`}>
            ${balance.toFixed(2)}
          </div>
        </div>
      </div>

      {aiAdvice && (
        <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <h3 className="font-semibold text-primary-900 mb-2">✨ AI Financial Advice</h3>
          <p className="text-primary-800 whitespace-pre-wrap">{aiAdvice}</p>
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Add Transaction</h3>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <select
            value={newTransaction.type}
            onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value as 'income' | 'expense' })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            type="text"
            value={newTransaction.description}
            onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
            placeholder="Description"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <input
            type="number"
            value={newTransaction.amount}
            onChange={(e) => setNewTransaction({ ...newTransaction, amount: Number(e.target.value) })}
            placeholder="Amount"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <select
            value={newTransaction.category}
            onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="date"
            value={newTransaction.date}
            onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={addTransaction}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-gray-800 mb-4">Recent Transactions</h3>
        <div className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No transactions yet. Add one above!</p>
          ) : (
            transactions.slice().reverse().map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{transaction.description}</div>
                  <div className="text-sm text-gray-500">
                    {transaction.category} • {format(new Date(transaction.date), 'MMM d, yyyy')}
                  </div>
                </div>
                <div className={`font-bold ${
                  transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                </div>
                <button
                  onClick={() => deleteTransaction(transaction.id)}
                  className="ml-4 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

