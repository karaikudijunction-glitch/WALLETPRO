import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Filter, Download, Trash2, Eye, Edit2, Upload, FileText, Image, AlertTriangle, X, ChevronDown } from 'lucide-react'
import { formatDate, isExpiringSoon, isExpired, DOC_CATEGORIES, cn, formatFileSize } from '../lib/utils'
import toast from 'react-hot-toast'
import DownloadModal from '../components/DownloadModal'
import DocumentModal from '../components/DocumentModal'

interface Document {
  id: string
  name: string
  category: string
  subcategory: string | null
  doc_number: string | null
  issue_date: string | null
  expiry_date: string | null
  description: string | null
  tags: string[]
  file_path: string
  file_name: string
  file_size: number
  file_type: string
  person_id: string | null
  created_at: string
  people?: { full_name: string } | null
}

export default function DocumentsPage() {
  const { user } = useAuth()
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editDoc, setEditDoc] = useState<Document | null>(null)
  const [downloadDoc, setDownloadDoc] = useState<Document | null>(null)
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [showFilterMenu, setShowFilterMenu] = useState(false)

  const fetchDocs = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase
      .from('documents')
      .select('*, people(full_name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (search) query = query.ilike('name', `%${search}%`)
    if (filterCategory) query = query.eq('category', filterCategory)

    const { data, error } = await query
    if (error) toast.error('Failed to load documents')
    else setDocs((data || []) as unknown as Document[])
    setLoading(false)
  }, [user, search, filterCategory])

  useEffect(() => { fetchDocs() }, [fetchDocs])

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.name}"? This cannot be undone.`)) return
    setDeleting(doc.id)
    try {
      await supabase.storage.from('documents').remove([doc.file_path])
      const { error } = await supabase.from('documents').delete().eq('id', doc.id)
      if (error) throw error
      toast.success('Document deleted')
      fetchDocs()
    } catch {
      toast.error('Failed to delete document')
    } finally {
      setDeleting(null)
    }
  }

  const handlePreview = async (doc: Document) => {
    try {
      const { data } = await supabase.storage.from('documents').createSignedUrl(doc.file_path, 60)
      if (data?.signedUrl) {
        setPreviewUrl(data.signedUrl)
        setPreviewDoc(doc)
      }
    } catch {
      toast.error('Failed to load preview')
    }
  }

  const allCategories = Object.keys(DOC_CATEGORIES)
  const expiringDocs = docs.filter(d => isExpiringSoon(d.expiry_date) || isExpired(d.expiry_date))

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">My Documents</h1>
          <p className="text-gray-500 text-sm mt-0.5">{docs.length} document{docs.length !== 1 ? 's' : ''} in vault</p>
        </div>
        <button
          onClick={() => { setEditDoc(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Document
        </button>
      </div>

      {/* Expiry alerts */}
      {expiringDocs.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span className="text-yellow-800 text-sm font-semibold">{expiringDocs.length} document(s) need attention</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {expiringDocs.map(d => (
              <span key={d.id} className={cn('text-xs px-2 py-1 rounded-full', isExpired(d.expiry_date) ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700')}>
                {d.name} — {isExpired(d.expiry_date) ? 'Expired' : `Expires ${formatDate(d.expiry_date)}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search documents…"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-blue-100 transition-colors"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-600 hover:border-blue-300 transition-colors"
          >
            <Filter className="w-4 h-4" />
            {filterCategory || 'All Categories'}
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {showFilterMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowFilterMenu(false)} />
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1 max-h-60 overflow-y-auto">
                <button className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-gray-600"
                  onClick={() => { setFilterCategory(''); setShowFilterMenu(false) }}>All Categories</button>
                {allCategories.map(cat => (
                  <button key={cat} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-gray-700"
                    onClick={() => { setFilterCategory(cat); setShowFilterMenu(false) }}>{cat}</button>
                ))}
              </div>
            </>
          )}
        </div>
        {filterCategory && (
          <button onClick={() => setFilterCategory('')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500">
            <X className="w-3.5 h-3.5" /> Clear filter
          </button>
        )}
      </div>

      {/* Documents Grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : docs.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Upload className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No documents found. Upload your first document.</p>
          <button onClick={() => { setEditDoc(null); setShowModal(true) }}
            className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Add Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {docs.map(doc => {
            const expired = isExpired(doc.expiry_date)
            const expiring = !expired && isExpiringSoon(doc.expiry_date)
            const isImage = doc.file_type?.startsWith('image/')
            return (
              <div key={doc.id} className={cn(
                'bg-white rounded-xl border p-4 hover:shadow-md transition-all group',
                expired ? 'border-red-200' : expiring ? 'border-yellow-200' : 'border-gray-100'
              )}>
                {/* Top */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                      {isImage ? <Image className="w-4 h-4 text-blue-500" /> : <FileText className="w-4 h-4 text-blue-500" />}
                    </div>
                    <div>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{doc.category}</span>
                      {doc.subcategory && <span className="ml-1 text-xs text-gray-400">{doc.subcategory}</span>}
                    </div>
                  </div>
                  {expired && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Expired</span>}
                  {expiring && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle className="w-2.5 h-2.5" />Expiring</span>}
                </div>

                <h3 className="font-semibold text-[#171717] mb-1 truncate">{doc.name}</h3>
                {doc.doc_number && <p className="text-xs text-gray-400 mb-1">#{doc.doc_number}</p>}
                {doc.people && <p className="text-xs text-gray-500 mb-2">👤 {doc.people.full_name}</p>}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mb-3">
                  {doc.issue_date && <span>Issued: {formatDate(doc.issue_date)}</span>}
                  {doc.expiry_date && <span className={expired ? 'text-red-500' : ''}>Expires: {formatDate(doc.expiry_date)}</span>}
                  <span>{formatFileSize(doc.file_size)}</span>
                </div>

                {/* Tags */}
                {doc.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {doc.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-gray-50">
                  <button onClick={() => handlePreview(doc)} title="Preview"
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => { setEditDoc(doc); setShowModal(true) }} title="Edit"
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDownloadDoc(doc)} title="Secure Download"
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-purple-600 px-2 py-1.5 rounded-lg hover:bg-purple-50 transition-colors">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(doc)} disabled={deleting === doc.id} title="Delete"
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors ml-auto">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <DocumentModal
          doc={editDoc}
          onClose={() => { setShowModal(false); setEditDoc(null) }}
          onSaved={fetchDocs}
        />
      )}

      {/* Download Modal */}
      {downloadDoc && (
        <DownloadModal
          doc={downloadDoc}
          onClose={() => setDownloadDoc(null)}
        />
      )}

      {/* Preview Modal */}
      {previewDoc && previewUrl && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => { setPreviewDoc(null); setPreviewUrl(null) }}>
          <div className="bg-white rounded-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold truncate">{previewDoc.name}</h3>
              <button onClick={() => { setPreviewDoc(null); setPreviewUrl(null) }} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {previewDoc.file_type?.startsWith('image/') ? (
                <img src={previewUrl} alt={previewDoc.name} className="max-w-full rounded-lg" />
              ) : (
                <iframe src={previewUrl} title={previewDoc.name} className="w-full h-[70vh] rounded-lg border" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
