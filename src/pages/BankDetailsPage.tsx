import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, CreditCard, X, Loader2 } from 'lucide-react'
import { ACCOUNT_TYPES, maskAccountNumber, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface BankAccount {
  id: string; account_holder: string; bank_name: string; branch: string | null
  account_type: string; account_number: string; ifsc: string | null; swift: string | null
  upi_id: string | null; purpose: string | null; notes: string | null; person_id: string | null
  created_at: string; people?: { full_name: string } | null
}

interface Person { id: string; full_name: string; relationship: string }

export default function BankDetailsPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editAccount, setEditAccount] = useState<BankAccount | null>(null)
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set())

  const fetchAccounts = useCallback(async () => {
    if (!user) return
    setLoading(true)
    let query = supabase.from('bank_accounts').select('*, people(full_name)').eq('user_id', user.id).order('created_at', { ascending: false })
    if (search) query = query.ilike('bank_name', `%${search}%`)
    const { data } = await query
    setAccounts((data || []) as unknown as BankAccount[])
    setLoading(false)
  }, [user, search])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  const toggleVisibility = (id: string) => {
    setVisibleIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this bank account?')) return
    await supabase.from('bank_accounts').delete().eq('id', id)
    toast.success('Account deleted')
    fetchAccounts()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">Bank Details</h1>
          <p className="text-gray-500 text-sm mt-0.5">{accounts.length} account{accounts.length !== 1 ? 's' : ''} stored</p>
        </div>
        <button onClick={() => { setEditAccount(null); setShowModal(true) }}
          className="flex items-center gap-2 bg-[#2878FF] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm">
          <Plus className="w-4 h-4" /> Add Account
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bank accounts…"
          className="w-full max-w-sm bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-[#2878FF]" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" /></div>
      ) : accounts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <CreditCard className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No bank accounts stored yet.</p>
          <button onClick={() => { setEditAccount(null); setShowModal(true) }} className="mt-4 inline-flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Add Account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {accounts.map(acc => {
            const isVisible = visibleIds.has(acc.id)
            return (
              <div key={acc.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all">
                {/* Bank header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#171717]">{acc.bank_name}</h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{acc.account_type}</span>
                    </div>
                  </div>
                  <button onClick={() => toggleVisibility(acc.id)} className="text-gray-400 hover:text-gray-700">
                    {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-xs">Account Holder</span>
                    <span className="font-medium">{acc.account_holder}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-xs">Account Number</span>
                    <span className="font-mono font-medium text-xs">{isVisible ? acc.account_number : maskAccountNumber(acc.account_number)}</span>
                  </div>
                  {acc.ifsc && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs">IFSC</span>
                      <span className="font-mono text-xs">{isVisible ? acc.ifsc : '••••••••'}</span>
                    </div>
                  )}
                  {acc.upi_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs">UPI ID</span>
                      <span className="text-xs">{isVisible ? acc.upi_id : '••••@••••'}</span>
                    </div>
                  )}
                  {acc.branch && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs">Branch</span>
                      <span className="text-xs">{acc.branch}</span>
                    </div>
                  )}
                  {acc.people && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs">Person</span>
                      <span className="text-xs">{acc.people.full_name}</span>
                    </div>
                  )}
                  {acc.purpose && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs">Purpose</span>
                      <span className="text-xs">{acc.purpose}</span>
                    </div>
                  )}
                </div>

                {!isVisible && (
                  <p className="text-xs text-gray-300 text-center mt-3">🔒 Click eye to reveal details</p>
                )}

                <div className="flex items-center gap-1.5 pt-3 border-t border-gray-50 mt-3">
                  <button onClick={() => { setEditAccount(acc); setShowModal(true) }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 px-2 py-1.5 rounded-lg hover:bg-green-50">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(acc.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 ml-auto">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && <BankModal account={editAccount} onClose={() => { setShowModal(false); setEditAccount(null) }} onSaved={fetchAccounts} />}
    </div>
  )
}

function BankModal({ account, onClose, onSaved }: { account: BankAccount | null; onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth()
  const [holder, setHolder] = useState(account?.account_holder || '')
  const [bankName, setBankName] = useState(account?.bank_name || '')
  const [branch, setBranch] = useState(account?.branch || '')
  const [accountType, setAccountType] = useState(account?.account_type || 'Savings')
  const [accountNumber, setAccountNumber] = useState(account?.account_number || '')
  const [ifsc, setIfsc] = useState(account?.ifsc || '')
  const [swift, setSwift] = useState(account?.swift || '')
  const [upiId, setUpiId] = useState(account?.upi_id || '')
  const [purpose, setPurpose] = useState(account?.purpose || '')
  const [notes, setNotes] = useState(account?.notes || '')
  const [personId, setPersonId] = useState(account?.person_id || '')
  const [people, setPeople] = useState<Person[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('people').select('id,full_name,relationship').eq('user_id', user!.id).then(({ data }) => setPeople((data || []) as Person[]))
  }, [user])

  const handleSave = async () => {
    if (!holder || !bankName || !accountNumber) { toast.error('Holder, bank name and account number are required'); return }
    setSaving(true)
    try {
      const payload = { user_id: user!.id, account_holder: holder, bank_name: bankName, branch: branch || null, account_type: accountType, account_number: accountNumber, ifsc: ifsc || null, swift: swift || null, upi_id: upiId || null, purpose: purpose || null, notes: notes || null, person_id: personId || null, updated_at: new Date().toISOString() }
      if (account) { await supabase.from('bank_accounts').update(payload).eq('id', account.id); toast.success('Account updated') }
      else { await supabase.from('bank_accounts').insert(payload); toast.success('Account added') }
      onSaved(); onClose()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">{account ? 'Edit Account' : 'Add Bank Account'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Account Holder *', value: holder, set: setHolder, placeholder: 'Full name', span: 2 },
              { label: 'Bank Name *', value: bankName, set: setBankName, placeholder: 'e.g. SBI, HDFC' },
              { label: 'Branch', value: branch, set: setBranch, placeholder: 'Branch name' },
              { label: 'Account Number *', value: accountNumber, set: setAccountNumber, placeholder: 'Account number' },
              { label: 'IFSC Code', value: ifsc, set: setIfsc, placeholder: 'SBIN0001234' },
              { label: 'SWIFT Code', value: swift, set: setSwift, placeholder: 'Optional' },
              { label: 'UPI ID', value: upiId, set: setUpiId, placeholder: 'name@bank' },
              { label: 'Purpose', value: purpose, set: setPurpose, placeholder: 'Salary, Savings…' },
            ].map(f => (
              <div key={f.label} className={cn(f.span === 2 ? 'col-span-2' : '')}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                <input value={f.value} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Account Type</label>
              <select value={accountType} onChange={e => setAccountType(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                {ACCOUNT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Linked Person</label>
              <select value={personId} onChange={e => setPersonId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] bg-white">
                <option value="">Unassigned</option>
                {people.map(p => <option key={p.id} value={p.id}>{p.full_name} ({p.relationship})</option>)}
              </select>
            </div>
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
            {account ? 'Save Changes' : 'Add Account'}
          </button>
        </div>
      </div>
    </div>
  )
}
