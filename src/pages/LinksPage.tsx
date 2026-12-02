import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Edit2, Trash2, Heart, ExternalLink, X, Loader2, Link2 } from 'lucide-react'
import { LINK_CATEGORIES, getFavicon, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Link {
  id: string; title: string; url: string; category: string | null; description: string | null
  favicon_url: string | null; is_favorite: boolean; tags: string[]; created_at: string
}

export default function LinksPage() {
  const { user } = useAuth()
  const [links, setLinks] = useState<Link[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterFavorites, setFilterFavorites] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editLink, setEditLink] = useState<Link | null>(null)

  const fetchLinks = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('external_links').select('*').eq('user_id', user.id).order('is_favorite', { ascending: false }).order('created_at', { ascending: false })
    if (search) query = query.ilike('title', `%${search}%`)
    if (filterCategory) query = query.eq('category', filterCategory)
    if (filterFavorites) query = query.eq('is_favorite', true)
    const { data } = await query
    setLinks((data || []) as Link[])
    setLoading(false)
  }, [user, search, filterCategory, filterFavorites])

  useEffect(() => { fetchLinks() }, [fetchLinks])

  const toggleFavorite = async (link: Link) => {
    await supabase.from('external_links').update({ is_favorite: !link.is_favorite }).eq('id', link.id)
    fetchLinks()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this link?')) return
    await supabase.from('external_links').delete().eq('id', id)
    toast.success('Link deleted')
    fetchLinks()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">External Links</h1>
          <p className="text-gray-500 text-sm mt-0.5">{links.length} link{links.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button onClick={() => { setEditLink(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> Save Link
        </button>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search links…"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
        </div>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]">
          <option value="">All Categories</option>
          {LINK_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <button onClick={() => setFilterFavorites(!filterFavorites)}
          className={cn('flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm transition-colors',
            filterFavorites ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-gray-200 text-gray-600 hover:border-red-200')}>
          <Heart className="w-4 h-4" fill={filterFavorites ? 'currentColor' : 'none'} /> Favorites
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : links.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Link2 className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No links saved yet.</p>
          <button onClick={() => { setEditLink(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Save First Link
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {links.map(link => (
            <div key={link.id} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  {link.favicon_url ? (
                    <img src={link.favicon_url} alt="" className="w-5 h-5" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  ) : (
                    <Link2 className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#171717] truncate text-sm">{link.title}</h3>
                  {link.category && <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full">{link.category}</span>}
                </div>
                <button onClick={() => toggleFavorite(link)} className={cn('transition-colors shrink-0', link.is_favorite ? 'text-red-500' : 'text-gray-200 hover:text-red-400')}>
                  <Heart className="w-4 h-4" fill={link.is_favorite ? 'currentColor' : 'none'} />
                </button>
              </div>

              <p className="text-xs text-[#2878FF] truncate mb-2">{link.url}</p>
              {link.description && <p className="text-xs text-gray-500 line-clamp-2 mb-2">{link.description}</p>}

              {link.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {link.tags.slice(0, 3).map(tag => <span key={tag} className="text-xs bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>)}
                </div>
              )}

              <div className="flex items-center gap-1.5 pt-2 border-t border-gray-50">
                <a href={link.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> Open
                </a>
                <button onClick={() => { setEditLink(link); setShowModal(true) }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(link.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 ml-auto">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <LinkModal link={editLink} onClose={() => { setShowModal(false); setEditLink(null) }} onSaved={fetchLinks} />}
    </div>
  )
}

function LinkModal({ link, onClose, onSaved }: { link: Link | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [title, setTitle] = useState(link?.title || '')
  const [url, setUrl] = useState(link?.url || '')
  const [category, setCategory] = useState(link?.category || '')
  const [description, setDescription] = useState(link?.description || '')
  const [tags, setTags] = useState(link?.tags?.join(', ') || '')
  const [isFavorite, setIsFavorite] = useState(link?.is_favorite || false)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title || !url) { toast.error('Title and URL are required'); return }
    setSaving(true)
    try {
      const favicon = getFavicon(url)
      const payload = { user_id: user!.id, title, url, category: category || null, description: description || null, favicon_url: favicon, is_favorite: isFavorite, tags: tags.split(',').map(t => t.trim()).filter(Boolean) }
      if (link) { await supabase.from('external_links').update(payload).eq('id', link.id); toast.success('Link updated') }
      else { await supabase.from('external_links').insert(payload); toast.success('Link saved') }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-semibold">{link ? 'Edit Link' : 'Save Link'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Link title"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">URL *</label>
            <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com" type="url"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                <option value="">Select category</option>
                {LINK_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Brief description"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isFavorite} onChange={e => setIsFavorite(e.target.checked)} className="accent-[#2878FF]" />
            <span className="text-sm text-gray-700">Mark as favorite</span>
          </label>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {link ? 'Save Changes' : 'Save Link'}
          </button>
        </div>
      </div>
    </div>
  )
}
