import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Pin, Heart, Archive, Trash2, Edit2, X, Loader2, StickyNote } from 'lucide-react'
import { timeAgo, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Note {
  id: string; title: string; content: string | null; category: string | null
  tags: string[]; is_pinned: boolean; is_favorite: boolean; is_archived: boolean; created_at: string; updated_at: string
}

export default function NotesPage() {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'pinned' | 'favorites' | 'archived'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editNote, setEditNote] = useState<Note | null>(null)

  const fetchNotes = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('notes').select('*').eq('user_id', user.id).order('is_pinned', { ascending: false }).order('updated_at', { ascending: false })
    if (search) query = query.ilike('title', `%${search}%`)
    if (filter === 'pinned') query = query.eq('is_pinned', true).eq('is_archived', false)
    else if (filter === 'favorites') query = query.eq('is_favorite', true).eq('is_archived', false)
    else if (filter === 'archived') query = query.eq('is_archived', true)
    else query = query.eq('is_archived', false)
    const { data } = await query
    setNotes((data || []) as Note[])
    setLoading(false)
  }, [user, search, filter])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  const toggleField = async (note: Note, field: 'is_pinned' | 'is_favorite' | 'is_archived') => {
    await supabase.from('notes').update({ [field]: !note[field] }).eq('id', note.id)
    fetchNotes()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this note?')) return
    await supabase.from('notes').delete().eq('id', id)
    toast.success('Note deleted')
    fetchNotes()
  }

  const NOTE_COLORS = ['bg-yellow-50 border-yellow-200', 'bg-blue-50 border-blue-200', 'bg-green-50 border-green-200', 'bg-pink-50 border-pink-200', 'bg-purple-50 border-purple-200', 'bg-orange-50 border-orange-200']

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">My Notes</h1>
          <p className="text-gray-500 text-sm mt-0.5">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setEditNote(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> New Note
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes…"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
          {(['all', 'pinned', 'favorites', 'archived'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors',
                filter === f ? 'bg-[#2878FF] text-white' : 'text-gray-500 hover:bg-gray-100')}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : notes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <StickyNote className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No notes found. Create your first note.</p>
          <button onClick={() => { setEditNote(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Create Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {notes.map((note, i) => (
            <div key={note.id} className={cn('rounded-xl border p-4 hover:shadow-md transition-all group relative', NOTE_COLORS[i % NOTE_COLORS.length])}>
              {note.is_pinned && (
                <div className="absolute top-3 right-3">
                  <Pin className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                </div>
              )}
              <h3 className="font-semibold text-[#171717] mb-2 pr-6 leading-tight">{note.title}</h3>
              {note.content && <p className="text-sm text-gray-600 line-clamp-4 mb-3">{note.content}</p>}
              {note.category && <span className="text-xs bg-white/60 text-gray-600 px-2 py-0.5 rounded-full">{note.category}</span>}
              {note.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {note.tags.slice(0, 3).map(tag => <span key={tag} className="text-xs bg-white/60 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>)}
                </div>
              )}
              <p className="text-xs text-gray-400 mt-3">{timeAgo(note.updated_at)}</p>
              <div className="flex items-center gap-1 mt-3 pt-2 border-t border-black/5">
                <button onClick={() => toggleField(note, 'is_pinned')} title="Pin" className={cn('p-1.5 rounded-lg hover:bg-black/5 transition-colors', note.is_pinned && 'text-yellow-500')}>
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => toggleField(note, 'is_favorite')} title="Favorite" className={cn('p-1.5 rounded-lg hover:bg-black/5 transition-colors', note.is_favorite && 'text-red-500')}>
                  <Heart className="w-3.5 h-3.5" fill={note.is_favorite ? 'currentColor' : 'none'} />
                </button>
                <button onClick={() => toggleField(note, 'is_archived')} title="Archive" className="p-1.5 rounded-lg hover:bg-black/5 transition-colors text-gray-500">
                  <Archive className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => { setEditNote(note); setShowModal(true) }} className="p-1.5 rounded-lg hover:bg-black/5 transition-colors text-gray-500">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-lg hover:bg-black/5 transition-colors text-gray-500 hover:text-red-500 ml-auto">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <NoteModal note={editNote} onClose={() => { setShowModal(false); setEditNote(null) }} onSaved={fetchNotes} />}
    </div>
  )
}

function NoteModal({ note, onClose, onSaved }: { note: Note | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [category, setCategory] = useState(note?.category || '')
  const [tags, setTags] = useState(note?.tags?.join(', ') || '')
  const [isPinned, setIsPinned] = useState(note?.is_pinned || false)
  const [isFavorite, setIsFavorite] = useState(note?.is_favorite || false)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      const payload = { user_id: user!.id, title, content: content || null, category: category || null, tags: tags.split(',').map(t => t.trim()).filter(Boolean), is_pinned: isPinned, is_favorite: isFavorite, updated_at: new Date().toISOString() }
      if (note) { await supabase.from('notes').update(payload).eq('id', note.id); toast.success('Note updated') }
      else { await supabase.from('notes').insert({ ...payload, is_archived: false }); toast.success('Note created') }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">{note ? 'Edit Note' : 'New Note'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Content</label>
            <textarea value={content} onChange={e => setContent(e.target.value)} rows={8} placeholder="Write your note here…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Work, Personal"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags (comma-separated)</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isPinned} onChange={e => setIsPinned(e.target.checked)} className="accent-[#2878FF]" />
              <span className="text-sm text-gray-700">Pin note</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFavorite} onChange={e => setIsFavorite(e.target.checked)} className="accent-[#2878FF]" />
              <span className="text-sm text-gray-700">Mark as favorite</span>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {note ? 'Save Changes' : 'Create Note'}
          </button>
        </div>
      </div>
    </div>
  )
}
