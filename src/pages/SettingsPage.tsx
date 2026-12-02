import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { User, Lock, Shield, Bell, Eye, EyeOff, Loader2, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { profile, updateProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPass, setShowCurrentPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const handleSaveProfile = async () => {
    setSavingProfile(true)
    try {
      await updateProfile({ full_name: fullName })
      toast.success('Profile updated')
    } catch { toast.error('Failed to update profile') } finally { setSavingProfile(false) }
  }

  const handleChangePassword = async () => {
    if (!currentPassword) { toast.error('Enter current password'); return }
    if (newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return }
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return }

    setSavingPassword(true)
    try {
      // Re-authenticate then update
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: profile?.email || '',
        password: currentPassword
      })
      if (authError) { toast.error('Current password is incorrect'); setSavingPassword(false); return }

      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error

      // Mark password as changed
      await updateProfile({ must_change_password: false })

      toast.success('Password changed successfully')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch { toast.error('Failed to change password') } finally { setSavingPassword(false) }
  }

  const passwordStrength = (p: string) => {
    let score = 0
    if (p.length >= 8) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    return score
  }

  const strength = passwordStrength(newPassword)
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const strengthColors = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500']

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[#171717]">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your account and security preferences</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-base font-semibold flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-blue-500" /> Profile Information
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input value={profile?.email || ''} disabled
              className="w-full border border-gray-100 bg-gray-50 rounded-xl px-3 py-2.5 text-sm text-gray-500 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#2878FF]" />
              <span className="text-sm font-medium text-[#2878FF]">Administrator</span>
            </div>
          </div>
          <button onClick={handleSaveProfile} disabled={savingProfile}
            className="flex items-center gap-2 bg-[#2878FF] text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-600 disabled:opacity-60">
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Save Profile
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-base font-semibold flex items-center gap-2 mb-5">
          <Lock className="w-4 h-4 text-orange-500" /> Change Password
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
            <div className="relative">
              <input type={showCurrentPass ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                placeholder="Current password" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm pr-10 focus:border-[#2878FF]" />
              <button onClick={() => setShowCurrentPass(!showCurrentPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
            <div className="relative">
              <input type={showNewPass ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm pr-10 focus:border-[#2878FF]" />
              <button onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {newPassword && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColors[strength] : 'bg-gray-200'}`} />
                  ))}
                </div>
                <p className="text-xs text-gray-500">{strengthLabels[strength] || ''}</p>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#2878FF]" />
          </div>
          <button onClick={handleChangePassword} disabled={savingPassword}
            className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-orange-600 disabled:opacity-60">
            {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            Change Password
          </button>
        </div>
      </div>

      {/* Security Info */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-green-500" /> Security Information
        </h2>
        <div className="space-y-3 text-sm">
          {[
            { label: 'Authentication', value: 'Supabase Auth (JWT)' },
            { label: 'Session Timeout', value: '30 minutes of inactivity' },
            { label: 'Storage', value: 'Private Supabase Storage buckets' },
            { label: 'Database', value: 'Row Level Security enabled on all tables' },
            { label: 'Downloads', value: 'Time-limited signed URLs (60s)' },
            { label: 'Encryption', value: 'TLS 1.3 in transit, AES-256 at rest' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <span className="text-gray-500">{item.label}</span>
              <span className="text-gray-700 font-medium text-xs">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-purple-500" /> Notification Preferences
        </h2>
        <div className="space-y-3">
          {[
            { label: 'Document expiry alerts', desc: 'Get notified 90 days before expiry' },
            { label: 'Project deadline alerts', desc: 'Get notified 7 days before deadline' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">{item.label}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
              </div>
              <div className="w-10 h-5 bg-[#2878FF] rounded-full relative cursor-pointer">
                <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
