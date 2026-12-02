import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Edit2, Trash2, FolderKanban, X, Loader2, Calendar, DollarSign } from 'lucide-react'
import { PROJECT_STATUSES, STATUS_COLORS, formatCurrency, formatDate, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Project {
  id: string; title: string; client_name: string | null; description: string | null
  technologies: string[]; start_date: string | null; deadline: string | null
  budget: number | null; advance_payment: number | null; pending_payment: number | null
  status: string; notes: string | null; created_at: string; updated_at: string
}

export default function ProjectsPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editProject, setEditProject] = useState<Project | null>(null)

  const fetchProjects = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('projects').select('*').eq('user_id', user.id).order('updated_at', { ascending: false })
    if (search) query = query.ilike('title', `%${search}%`)
    if (filterStatus) query = query.eq('status', filterStatus)
    const { data } = await query
    setProjects((data || []) as Project[])
    setLoading(false)
  }, [user, search, filterStatus])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    toast.success('Project deleted')
    fetchProjects()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">Projects</h1>
          <p className="text-gray-500 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setEditProject(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]">
          <option value="">All Statuses</option>
          {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <FolderKanban className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No projects yet.</p>
          <button onClick={() => { setEditProject(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(proj => {
            const pending = (proj.budget || 0) - (proj.advance_payment || 0)
            return (
              <div key={proj.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <FolderKanban className="w-4 h-4 text-indigo-500" />
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[proj.status] || 'bg-gray-100 text-gray-700')}>
                    {proj.status}
                  </span>
                </div>
                <h3 className="font-semibold text-[#171717] mb-1">{proj.title}</h3>
                {proj.client_name && <p className="text-xs text-gray-500 mb-2">Client: {proj.client_name}</p>}
                {proj.description && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{proj.description}</p>}

                {proj.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {proj.technologies.slice(0, 4).map(tech => (
                      <span key={tech} className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{tech}</span>
                    ))}
                  </div>
                )}

                <div className="space-y-1 text-xs text-gray-500">
                  {proj.start_date && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      <span>Started: {formatDate(proj.start_date)}</span>
                    </div>
                  )}
                  {proj.deadline && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-orange-400" />
                      <span>Deadline: {formatDate(proj.deadline)}</span>
                    </div>
                  )}
                  {proj.budget && (
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-3 h-3 text-green-500" />
                      <span>Budget: {formatCurrency(proj.budget)}</span>
                      {pending > 0 && <span className="text-orange-500">(Pending: {formatCurrency(pending)})</span>}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pt-3 border-t border-gray-50 mt-3">
                  <button onClick={() => { setEditProject(proj); setShowModal(true) }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(proj.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 ml-auto">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && <ProjectModal project={editProject} onClose={() => { setShowModal(false); setEditProject(null) }} onSaved={fetchProjects} />}
    </div>
  )
}

function ProjectModal({ project, onClose, onSaved }: { project: Project | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [title, setTitle] = useState(project?.title || '')
  const [clientName, setClientName] = useState(project?.client_name || '')
  const [description, setDescription] = useState(project?.description || '')
  const [technologies, setTechnologies] = useState(project?.technologies?.join(', ') || '')
  const [startDate, setStartDate] = useState(project?.start_date || '')
  const [deadline, setDeadline] = useState(project?.deadline || '')
  const [budget, setBudget] = useState(project?.budget?.toString() || '')
  const [advance, setAdvance] = useState(project?.advance_payment?.toString() || '')
  const [status, setStatus] = useState(project?.status || 'New')
  const [notes, setNotes] = useState(project?.notes || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      const budgetNum = budget ? parseFloat(budget) : null
      const advanceNum = advance ? parseFloat(advance) : null
      const payload = {
        user_id: user!.id, title, client_name: clientName || null, description: description || null,
        technologies: technologies.split(',').map(t => t.trim()).filter(Boolean),
        start_date: startDate || null, deadline: deadline || null,
        budget: budgetNum, advance_payment: advanceNum,
        pending_payment: budgetNum && advanceNum ? budgetNum - advanceNum : budgetNum,
        status, notes: notes || null, updated_at: new Date().toISOString()
      }
      if (project) { await supabase.from('projects').update(payload).eq('id', project.id); toast.success('Project updated') }
      else { await supabase.from('projects').insert(payload); toast.success('Project created') }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">{project ? 'Edit Project' : 'New Project'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Project Title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Project title"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Client Name</label>
              <input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Client name"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Technologies (comma-separated)</label>
              <input value={technologies} onChange={e => setTechnologies(e.target.value)} placeholder="React, Node.js, Supabase"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deadline</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Budget (₹)</label>
              <input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Advance Payment (₹)</label>
              <input type="number" value={advance} onChange={e => setAdvance(e.target.value)} placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Project description…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Additional notes"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {project ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  )
}
