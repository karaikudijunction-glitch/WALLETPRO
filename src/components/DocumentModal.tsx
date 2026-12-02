import { useState, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { X, Upload, Loader2 } from 'lucide-react'
import { DOC_CATEGORIES, formatFileSize, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Doc {
  id: string; name: string; category: string; subcategory: string | null
  doc_number: string | null; issue_date: string | null; expiry_date: string | null
  description: string | null; tags: string[]; file_path: string; file_name: string
  file_size: number; file_type: string; person_id: string | null
}

interface Person { id: string; full_name: string; relationship: string }

interface Props {
  doc: Doc | null
  onClose: () => void
  onSaved: () => void
}

export default function DocumentModal({ doc, onClose, onSaved }: Props) {
  const { user } = useAuth()
  const [name, setName] = useState(doc?.name || '')
  const [category, setCategory] = useState(doc?.category || 'Identity')
  const [subcategory, setSubcategory] = useState(doc?.subcategory || '')
  const [docNumber, setDocNumber] = useState(doc?.doc_number || '')
  const [issueDate, setIssueDate] = useState(doc?.issue_date || '')
  const [expiryDate, setExpiryDate] = useState(doc?.expiry_date || '')
  const [description, setDescription] = useState(doc?.description || '')
  const [tags, setTags] = useState(doc?.tags?.join(', ') || '')
  const [personId, setPersonId] = useState(doc?.person_id || '')
  const [file, setFile] = useState<File | null>(null)
  const [people, setPeople] = useState<Person[]>([])
  const [saving, setSaving] = useState(false)
  const [customCategory, setCustomCategory] = useState('')

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxSize: 20 * 1024 * 1024,
    onDrop: (accepted) => { if (accepted[0]) setFile(accepted[0]) },
    onDropRejected: () => toast.error('File too large or unsupported format (max 20MB)'),
  })

  useEffect(() => {
    supabase.from('people').select('id,full_name,relationship').eq('user_id', user!.id).then(({ data }) => {
      setPeople((data || []) as Person[])
    })
  }, [user])

  const subcats = category === 'Custom'
    ? [customCategory || 'Other']
    : (DOC_CATEGORIES[category as keyof typeof DOC_CATEGORIES] || [])

  const handleSave = async () => {
    if (!name) { toast.error('Document name is required'); return }
    if (!doc && !file) { toast.error('Please upload a file'); return }
    setSaving(true)
    try {
      let filePath = doc?.file_path || ''
      let fileName = doc?.file_name || ''
      let fileSize = doc?.file_size || 0
      let fileType = doc?.file_type || ''

      if (file) {
        const ext = file.name.split('.').pop()
        filePath = `${user!.id}/${Date.now()}.${ext}`
        fileName = file.name
        fileSize = file.size
        fileType = file.type

        const { error: uploadErr } = await supabase.storage.from('documents').upload(filePath, file, { upsert: true })
        if (uploadErr) throw uploadErr
      }

      const payload = {
        user_id: user!.id,
        name,
        category,
        subcategory: subcategory || null,
        doc_number: docNumber || null,
        issue_date: issueDate || null,
        expiry_date: expiryDate || null,
        description: description || null,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        file_path: filePath,
        file_name: fileName,
        file_size: fileSize,
        file_type: fileType,
        person_id: personId || null,
        updated_at: new Date().toISOString(),
      }

      if (doc) {
        const { error } = await supabase.from('documents').update(payload).eq('id', doc.id)
        if (error) throw error
        toast.success('Document updated')
      } else {
        const { error } = await supabase.from('documents').insert(payload)
        if (error) throw error
        toast.success('Document added')
      }
      onSaved()
      onClose()
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Failed to save document')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold">{doc ? 'Edit Document' : 'Add Document'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {doc ? 'Replace File (optional)' : 'Upload File *'}
            </label>
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors',
                isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              )}
            >
              <input {...getInputProps()} />
              {file ? (
                <div className="text-sm text-gray-700">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-gray-400 text-xs mt-1">{formatFileSize(file.size)}</p>
                </div>
              ) : (
                <div>
                  <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Drop file here or <span className="text-[#2878FF]">browse</span></p>
                  <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG up to 20MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Document Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Aadhaar Card"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-blue-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Document Number</label>
              <input value={docNumber} onChange={e => setDocNumber(e.target.value)} placeholder="Optional"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-blue-100" />
            </div>
          </div>

          {/* Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
              <select value={category} onChange={e => { setCategory(e.target.value); setSubcategory('') }}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {Object.keys(DOC_CATEGORIES).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Subcategory</label>
              {category === 'Custom' ? (
                <input value={customCategory} onChange={e => setCustomCategory(e.target.value)} placeholder="Enter type"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
              ) : (
                <select value={subcategory} onChange={e => setSubcategory(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                  <option value="">Select type</option>
                  {subcats.map(s => <option key={s}>{s}</option>)}
                </select>
              )}
            </div>
          </div>

          {/* Person */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Owner / Person</label>
            <select value={personId} onChange={e => setPersonId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
              <option value="">Unassigned</option>
              {people.map(p => <option key={p.id} value={p.id}>{p.full_name} ({p.relationship})</option>)}
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Issue Date</label>
              <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry Date</label>
              <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>

          {/* Description & Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Optional notes…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags (comma-separated)</label>
            <input value={tags} onChange={e => setTags(e.target.value)} placeholder="identity, 2024, important"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {doc ? 'Save Changes' : 'Add Document'}
          </button>
        </div>
      </div>
    </div>
  )
}
