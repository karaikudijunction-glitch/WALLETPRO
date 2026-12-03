import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Edit2, Trash2, Lightbulb, X, Loader2, Grid, List } from 'lucide-react'
import { IDEA_STATUSES, IDEA_PRIORITIES, STATUS_COLORS, formatCurrency, timeAgo, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Idea {
  id: string; title: string; description: string | null; category: string | null
  priority: string; status: string; estimated_budget: number | null
  expected_start: string | null; related_links: string[]; created_at: string; updated_at: string
}

export default function IdeasPage() {
  const { user } = useAuth()
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showModal, setShowModal] = useState(false)
  const [editIdea, setEditIdea] = useState<Idea | null>(null)

  const fetchIdeas = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('ideas').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    if (search) query = query.ilike('title', `%${search}%`)
    if (filterStatus) query = query.eq('status', filterStatus)
    const { data } = await query
    setIdeas((data || []) as Idea[])
    setLoading(false)
  }, [user, search, filterStatus])

  useEffect(() => { fetchIdeas() }, [fetchIdeas])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this idea?')) return
    await supabase.from('ideas').delete().eq('id', id)
    toast.success('Idea deleted')
    fetchIdeas()
  }

  const PRIORITY_COLORS: Record<string, string> = {
    'Low': 'bg-gray-100 text-gray-600',
    'Medium': 'bg-blue-100 text-blue-700',
    'High': 'bg-orange-100 text-orange-700',
    'Critical': 'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">My Ideas</h1>
          <p className="text-gray-500 text-sm mt-0.5">{ideas.length} idea{ideas.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
            <button onClick={() => setViewMode('grid')} className={cn('p-1.5 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-[#2878FF] text-white' : 'text-gray-500 hover:bg-gray-100')}>
              <Grid className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('list')} className={cn('p-1.5 rounded-lg transition-colors', viewMode === 'list' ? 'bg-[#2878FF] text-white' : 'text-gray-500 hover:bg-gray-100')}>
              <List className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => { setEditIdea(null); setShowModal(true) }}
            className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
            <Plus className="w-4 h-4" /> Add Idea
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search ideas…"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]">
          <option value="">All Statuses</option>
          {IDEA_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : ideas.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Lightbulb className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No ideas yet. Capture your first idea!</p>
          <button onClick={() => { setEditIdea(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Add Idea
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ideas.map(idea => (
            <div key={idea.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4 text-orange-500" />
                </div>
                <div className="flex gap-1.5">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', PRIORITY_COLORS[idea.priority] || 'bg-gray-100 text-gray-700')}>{idea.priority}</span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[idea.status] || 'bg-gray-100 text-gray-700')}>{idea.status}</span>
                </div>
              </div>
              <h3 className="font-semibold text-[#171717] mb-2">{idea.title}</h3>
              {idea.description && <p className="text-sm text-gray-500 line-clamp-3 mb-3">{idea.description}</p>}
              {idea.category && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{idea.category}</span>}
              {idea.estimated_budget && <p className="text-xs text-gray-500 mt-2">Budget: {formatCurrency(idea.estimated_budget)}</p>}
              <p className="text-xs text-gray-400 mt-3">{timeAgo(idea.created_at)}</p>
              <div className="flex items-center gap-1.5 pt-3 border-t border-gray-50 mt-3">
                <button onClick={() => { setEditIdea(idea); setShowModal(true) }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(idea.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 ml-auto">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Title', 'Category', 'Priority', 'Status', 'Budget', 'Updated', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {ideas.map(idea => (
                <tr key={idea.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium truncate max-w-xs">{idea.title}</td>
                  <td className="px-4 py-3 text-gray-500">{idea.category || '—'}</td>
                  <td className="px-4 py-3"><span className={cn('text-xs px-2 py-0.5 rounded-full', PRIORITY_COLORS[idea.priority])}>{idea.priority}</span></td>
                  <td className="px-4 py-3"><span className={cn('text-xs px-2 py-0.5 rounded-full', STATUS_COLORS[idea.status])}>{idea.status}</span></td>
                  <td className="px-4 py-3 text-gray-500">{idea.estimated_budget ? formatCurrency(idea.estimated_budget) : '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{timeAgo(idea.updated_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditIdea(idea); setShowModal(true) }} className="p-1.5 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors text-gray-400"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(idea.id)} className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-gray-400"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <IdeaModal idea={editIdea} onClose={() => { setShowModal(false); setEditIdea(null) }} onSaved={fetchIdeas} />}
    </div>
  )
}

function IdeaModal({ idea, onClose, onSaved }: { idea: Idea | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [title, setTitle] = useState(idea?.title || '')
  const [description, setDescription] = useState(idea?.description || '')
  const [category, setCategory] = useState(idea?.category || '')
  const [priority, setPriority] = useState(idea?.priority || 'Medium')
  const [status, setStatus] = useState(idea?.status || 'New')
  const [budget, setBudget] = useState(idea?.estimated_budget?.toString() || '')
  const [expectedStart, setExpectedStart] = useState(idea?.expected_start || '')
  const [relatedLinks, setRelatedLinks] = useState(idea?.related_links?.join('\n') || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      const payload = { user_id: user!.id, title, description: description || null, category: category || null, priority, status, estimated_budget: budget ? parseFloat(budget) : null, expected_start: expectedStart || null, related_links: relatedLinks.split('\n').map(l => l.trim()).filter(Boolean), updated_at: new Date().toISOString() }
      if (idea) { await supabase.from('ideas').update(payload).eq('id', idea.id); toast.success('Idea updated') }
      else { await supabase.from('ideas').insert(payload); toast.success('Idea saved') }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">{idea ? 'Edit Idea' : 'New Idea'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Idea Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="What's your idea?"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={5} placeholder="Describe your idea in detail…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Tech, Business"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {IDEA_PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {IDEA_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Estimated Budget (₹)</label>
              <input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Expected Start Date</label>
              <input type="date" value={expectedStart} onChange={e => setExpectedStart(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Related Links (one per line)</label>
            <textarea value={relatedLinks} onChange={e => setRelatedLinks(e.target.value)} rows={3} placeholder="https://example.com"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {idea ? 'Save Changes' : 'Save Idea'}
          </button>
        </div>
      </div>
    </div>
  )
}
