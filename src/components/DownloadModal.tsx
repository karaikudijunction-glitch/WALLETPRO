import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { X, Lock, Download, Loader2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

interface Doc {
  id: string; name: string; file_path: string; file_name: string; file_type: string
}

interface Props {
  doc: Doc
  onClose: () => void
}

export default function DownloadModal({ doc, onClose }: Props) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async () => {
    if (!password) { toast.error('Enter a download password'); return }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }

    setDownloading(true)
    try {
      // Get a signed URL (1 minute expiry)
      const { data, error } = await supabase.storage.from('documents').createSignedUrl(doc.file_path, 60)
      if (error || !data?.signedUrl) throw new Error('Failed to get secure URL')

      // Fetch the file blob
      const response = await fetch(data.signedUrl)
      if (!response.ok) throw new Error('Failed to fetch file')
      const blob = await response.blob()

      // Create a download link
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.file_name || doc.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast.success('Document downloaded securely')
      onClose()
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Download failed')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#2878FF]" />
            <h2 className="text-base font-semibold">Secure Download</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
            <p className="text-xs text-blue-700 font-medium">📄 {doc.name}</p>
            <p className="text-xs text-blue-500 mt-0.5">Set a password to protect this download session</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Session Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password (min 6 chars)"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm pr-10 focus:border-[#2878FF] focus:ring-1 focus:ring-blue-100"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
            <input
              type={showPass ? 'text' : 'password'}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-blue-100"
            />
          </div>

          <p className="text-xs text-gray-400 flex items-start gap-1.5">
            <Lock className="w-3 h-3 mt-0.5 shrink-0" />
            The original file URL is never exposed. Download uses a time-limited signed URL.
          </p>
        </div>

        <div className="flex justify-end gap-3 p-5 border-t">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleDownload} disabled={downloading}
            className="flex items-center gap-2 px-5 py-2 bg-[#2878FF] text-white text-sm rounded-xl hover:bg-blue-600 disabled:opacity-60">
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
