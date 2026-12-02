import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Edit2, Trash2, User, Phone, Mail, MapPin, FileText, CreditCard, ChevronRight, X, Loader2 } from 'lucide-react'
import { RELATIONSHIPS, formatDate, cn } from '../lib/utils'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'

interface Person {
  id: string; full_name: string; relationship: string; dob: string | null
  mobile: string | null; email: string | null; address: string | null
  photo_url: string | null; notes: string | null; created_at: string
}

export default function PeoplePage() {
  const { user } = useAuth()
  const [people, setPeople] = useState<Person[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editPerson, setEditPerson] = useState<Person | null>(null)
  const [viewPerson, setViewPerson] = useState<Person | null>(null)

  const fetchPeople = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('people').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    if (search) query = query.ilike('full_name', `%${search}%`)
    const { data } = await query
    setPeople((data || []) as Person[])
    setLoading(false)
  }, [user, search])

  useEffect(() => { fetchPeople() }, [fetchPeople])

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}? This will also remove their documents.`)) return
    await supabase.from('people').delete().eq('id', id)
    toast.success('Person deleted')
    fetchPeople()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">People</h1>
          <p className="text-gray-500 text-sm mt-0.5">{people.length} person{people.length !== 1 ? 's' : ''} in your vault</p>
        </div>
        <button onClick={() => { setEditPerson(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> Add Person
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people…"
          className="w-full max-w-sm bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : people.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <User className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No people added yet.</p>
          <button onClick={() => { setEditPerson(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Add First Person
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {people.map(person => (
            <div key={person.id} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                  {person.photo_url ? (
                    <img src={person.photo_url} alt="" className="w-11 h-11 rounded-full object-cover" />
                  ) : (
                    <span className="text-purple-700 text-lg font-semibold">{person.full_name[0]}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#171717] truncate">{person.full_name}</h3>
                  <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">{person.relationship}</span>
                </div>
              </div>
              {person.dob && <p className="text-xs text-gray-500 flex items-center gap-1.5 mb-1"><User className="w-3 h-3" /> Born: {formatDate(person.dob)}</p>}
              {person.mobile && <p className="text-xs text-gray-500 flex items-center gap-1.5 mb-1"><Phone className="w-3 h-3" /> {person.mobile}</p>}
              {person.email && <p className="text-xs text-gray-500 flex items-center gap-1.5 mb-1 truncate"><Mail className="w-3 h-3" /> {person.email}</p>}
              {person.address && <p className="text-xs text-gray-500 flex items-start gap-1.5 mb-1"><MapPin className="w-3 h-3 mt-0.5 shrink-0" /> <span className="line-clamp-1">{person.address}</span></p>}

              <div className="flex items-center gap-1.5 pt-3 border-t border-gray-50 mt-3">
                <button onClick={() => setViewPerson(person)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-50">
                  <ChevronRight className="w-3.5 h-3.5" /> View
                </button>
                <button onClick={() => { setEditPerson(person); setShowModal(true) }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(person.id, person.full_name)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 ml-auto">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <PersonModal person={editPerson} onClose={() => { setShowModal(false); setEditPerson(null) }} onSaved={fetchPeople} />}
      {viewPerson && <PersonView person={viewPerson} onClose={() => setViewPerson(null)} />}
    </div>
  )
}

function PersonModal({ person, onClose, onSaved }: { person: Person | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [fullName, setFullName] = useState(person?.full_name || '')
  const [relationship, setRelationship] = useState(person?.relationship || 'Myself')
  const [dob, setDob] = useState(person?.dob || '')
  const [mobile, setMobile] = useState(person?.mobile || '')
  const [email, setEmail] = useState(person?.email || '')
  const [address, setAddress] = useState(person?.address || '')
  const [notes, setNotes] = useState(person?.notes || '')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': [] }, maxFiles: 1,
    onDrop: (files) => setPhotoFile(files[0] || null)
  })

  const handleSave = async () => {
    if (!fullName) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      let photoUrl = person?.photo_url || null
      if (photoFile) {
        const path = `${user!.id}/photos/${Date.now()}.${photoFile.name.split('.').pop()}`
        await supabase.storage.from('documents').upload(path, photoFile, { upsert: true })
        const { data } = supabase.storage.from('documents').getPublicUrl(path)
        photoUrl = data.publicUrl
      }
      const payload = { user_id: user!.id, full_name: fullName, relationship, dob: dob || null, mobile: mobile || null, email: email || null, address: address || null, notes: notes || null, photo_url: photoUrl, updated_at: new Date().toISOString() }
      if (person) {
        await supabase.from('people').update(payload).eq('id', person.id)
        toast.success('Person updated')
      } else {
        await supabase.from('people').insert(payload)
        toast.success('Person added')
      }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">{person ? 'Edit Person' : 'Add Person'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          {/* Photo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo</label>
            <div {...getRootProps()} className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-blue-300">
              <input {...getInputProps()} />
              {photoFile ? <p className="text-sm text-gray-700">{photoFile.name}</p> : <p className="text-sm text-gray-400">Drop photo or click to upload</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full Name"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Relationship</label>
              <select value={relationship} onChange={e => setRelationship(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {RELATIONSHIPS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date of Birth</label>
              <input type="date" value={dob} onChange={e => setDob(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile</label>
              <input value={mobile} onChange={e => setMobile(e.target.value)} placeholder="+91 9999999999"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)} rows={2} placeholder="Full address"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Any additional notes"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {person ? 'Save Changes' : 'Add Person'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PersonView({ person, onClose }: { person: Person; onClose: () => void }) {
  const { user } = useAuth()
  const [docs, setDocs] = useState<{ id: string; name: string; category: string }[]>([])
  const [bankAccounts, setBankAccounts] = useState<{ id: string; bank_name: string; account_type: string }[]>([])

  useEffect(() => {
    supabase.from('documents').select('id,name,category').eq('person_id', person.id).eq('user_id', user!.id).then(({ data }) => setDocs(data || []))
    supabase.from('bank_accounts').select('id,bank_name,account_type').eq('person_id', person.id).eq('user_id', user!.id).then(({ data }) => setBankAccounts(data || []))
  }, [person.id, user])

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-semibold">Person Profile</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
              {person.photo_url ? <img src={person.photo_url} alt="" className="w-16 h-16 rounded-full object-cover" /> : <span className="text-purple-700 text-2xl font-bold">{person.full_name[0]}</span>}
            </div>
            <div>
              <h3 className="text-xl font-bold">{person.full_name}</h3>
              <span className="text-sm bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">{person.relationship}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {person.dob && <div><p className="text-gray-400 text-xs">Date of Birth</p><p className="font-medium">{formatDate(person.dob)}</p></div>}
            {person.mobile && <div><p className="text-gray-400 text-xs">Mobile</p><p className="font-medium">{person.mobile}</p></div>}
            {person.email && <div className="col-span-2"><p className="text-gray-400 text-xs">Email</p><p className="font-medium">{person.email}</p></div>}
            {person.address && <div className="col-span-2"><p className="text-gray-400 text-xs">Address</p><p className="font-medium">{person.address}</p></div>}
            {person.notes && <div className="col-span-2"><p className="text-gray-400 text-xs">Notes</p><p className="font-medium">{person.notes}</p></div>}
          </div>
          {docs.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><FileText className="w-4 h-4 text-blue-500" /> Documents ({docs.length})</h4>
              <div className="space-y-1">{docs.map(d => <div key={d.id} className="text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">{d.name} · {d.category}</div>)}</div>
            </div>
          )}
          {bankAccounts.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4 text-green-500" /> Bank Accounts ({bankAccounts.length})</h4>
              <div className="space-y-1">{bankAccounts.map(b => <div key={b.id} className="text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">{b.bank_name} · {b.account_type}</div>)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
