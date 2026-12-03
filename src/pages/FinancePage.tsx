import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, TrendingUp, TrendingDown, X, Loader2, DollarSign, PieChart } from 'lucide-react'
import { formatCurrency, formatDate, cn } from '../lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RPieChart, Pie, Cell, Legend } from 'recharts'
import toast from 'react-hot-toast'

interface Transaction {
  id: string; type: 'income' | 'expense'; category: string; amount: number
  description: string | null; date: string; project_id: string | null; created_at: string
  projects?: { title: string } | null
}

export default function FinancePage() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  const fetchTransactions = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('transactions').select('*, projects(title)').eq('user_id', user.id).order('date', { ascending: false })
    if (filterType !== 'all') query = query.eq('type', filterType)
    const { data } = await query
    setTransactions((data || []) as unknown as Transaction[])
    setLoading(false)
  }, [user, filterType])

  useEffect(() => { fetchTransactions() }, [fetchTransactions])

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = totalIncome - totalExpense

  // Monthly chart data
  const monthlyData = transactions.reduce((acc, t) => {
    const month = t.date.substring(0, 7)
    if (!acc[month]) acc[month] = { month, income: 0, expense: 0 }
    if (t.type === 'income') acc[month].income += t.amount
    else acc[month].expense += t.amount
    return acc
  }, {} as Record<string, { month: string; income: number; expense: number }>)
  const chartData = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month)).slice(-6)

  // Category pie data
  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find(x => x.name === t.category)
      if (existing) existing.value += t.amount
      else acc.push({ name: t.category, value: t.amount })
      return acc
    }, [] as { name: string; value: number }[])

  const COLORS = ['#2878FF', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#06b6d4']

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return
    await supabase.from('transactions').delete().eq('id', id)
    toast.success('Transaction deleted')
    fetchTransactions()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">My Finance</h1>
          <p className="text-gray-500 text-sm mt-0.5">Track income, expenses and revenue</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> Add Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-500 font-medium">Total Income</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
            <span className="text-sm text-gray-500 font-medium">Total Expenses</span>
          </div>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(totalExpense)}</p>
        </div>
        <div className={cn('bg-white rounded-xl border p-5', balance >= 0 ? 'border-green-100' : 'border-red-100')}>
          <div className="flex items-center gap-3 mb-3">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', balance >= 0 ? 'bg-blue-50' : 'bg-red-50')}>
              <DollarSign className={cn('w-4 h-4', balance >= 0 ? 'text-blue-600' : 'text-red-500')} />
            </div>
            <span className="text-sm text-gray-500 font-medium">Net Balance</span>
          </div>
          <p className={cn('text-2xl font-bold', balance >= 0 ? 'text-[#2878FF]' : 'text-red-500')}>{formatCurrency(balance)}</p>
        </div>
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Monthly Overview</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v) || 0)} />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {categoryData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Expense by Category</h2>
              <ResponsiveContainer width="100%" height={220}>
                <RPieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(Number(v) || 0)} />
                  <Legend />
                </RPieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
          {(['all', 'income', 'expense'] as const).map(f => (
            <button key={f} onClick={() => setFilterType(f)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors',
                filterType === f ? 'bg-[#2878FF] text-white' : 'text-gray-500 hover:bg-gray-100')}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
          {transactions.length === 0 ? (
            <div className="p-12 text-center">
              <PieChart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No transactions yet. Add your first one!</p>
            </div>
          ) : (
            <table className="w-full text-sm min-w-[640px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Date', 'Type', 'Category', 'Description', 'Project', 'Amount', ''].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-500">{formatDate(t.date)}</td>
                    <td className="px-4 py-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                        {t.type === 'income' ? '↑ Income' : '↓ Expense'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{t.category}</td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{t.description || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{t.projects?.title || '—'}</td>
                    <td className={cn('px-4 py-3 font-semibold', t.type === 'income' ? 'text-green-600' : 'text-red-500')}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(t.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {showModal && <TransactionModal onClose={() => setShowModal(false)} onSaved={fetchTransactions} />}
    </div>
  )
}

function TransactionModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [type, setType] = useState<'income' | 'expense'>('income')
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [projectId, setProjectId] = useState('')
  const [projects, setProjects] = useState<{ id: string; title: string }[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('projects').select('id,title').eq('user_id', user!.id).then(({ data }) => setProjects(data || []))
  }, [user])

  const incomeCategories = ['Project Payment', 'Salary', 'Freelance', 'Investment Return', 'Other']
  const expenseCategories = ['Software', 'Hardware', 'Marketing', 'Office', 'Travel', 'Food', 'Entertainment', 'Other']

  const handleSave = async () => {
    if (!category || !amount || !date) { toast.error('Category, amount and date are required'); return }
    setSaving(true)
    try {
      await supabase.from('transactions').insert({ user_id: user!.id, type, category, amount: parseFloat(amount), description: description || null, date, project_id: projectId || null })
      toast.success('Transaction added')
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-semibold">Add Transaction</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex gap-2">
            {(['income', 'expense'] as const).map(t => (
              <button key={t} onClick={() => { setType(t); setCategory('') }}
                className={cn('flex-1 py-2.5 rounded-xl text-sm font-medium capitalize border transition-colors',
                  type === t
                    ? t === 'income' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-300 text-red-700'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50')}>
                {t === 'income' ? '↑ Income' : '↓ Expense'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                <option value="">Select</option>
                {(type === 'income' ? incomeCategories : expenseCategories).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹) *</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Link to Project</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                <option value="">None</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Optional description"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Add Transaction
          </button>
        </div>
      </div>
    </div>
  )
}
