import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { Eye, EyeOff, Shield, Lock, Mail, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { signIn, session, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && session) return <Navigate to="/dashboard" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please enter your credentials')
      return
    }
    setSubmitting(true)
    const { error } = await signIn(email, password, rememberMe)
    if (error) {
      toast.error('Invalid credentials. Please try again.')
    } else {
      toast.success('Welcome back!')
    }
    setSubmitting(false)
  }

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Enter your email address first')
      return
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password'
    })
    if (error) {
      toast.error('Could not send reset email')
    } else {
      toast.success('Password reset email sent!')
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4"
      style={{ backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(40,120,255,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(40,120,255,0.05) 0%, transparent 50%)' }}>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-11 h-11 bg-[#2878FF] rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <span className="text-white text-2xl font-bold tracking-tight">WALLET</span>
              <span className="text-[#2878FF] text-2xl font-bold tracking-tight"> PRO</span>
            </div>
          </div>
          <p className="text-gray-400 text-sm">Your Private Digital Vault</p>
        </div>

        {/* Card */}
        <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-8 shadow-2xl">
          {!isSupabaseConfigured && (
            <div className="mb-6 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200 space-y-1">
                <p className="font-semibold text-amber-300">Supabase is not configured yet</p>
                <p>Create a <code className="bg-black/40 px-1 py-0.5 rounded">.env</code> file in the project root with <code className="bg-black/40 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and <code className="bg-black/40 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>, then restart the dev server.</p>
              </div>
            </div>
          )}

          <h2 className="text-white text-xl font-semibold mb-1">Sign In</h2>
          <p className="text-gray-400 text-sm mb-7">Authorized access only</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@walletpro.app"
                  className="w-full bg-[#111] border border-gray-700 text-white rounded-xl pl-10 pr-4 py-3 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-[#2878FF] transition-colors placeholder:text-gray-600"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-300 text-sm font-medium">Password</label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[#2878FF] text-xs hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full bg-[#111] border border-gray-700 text-white rounded-xl pl-10 pr-11 py-3 text-sm focus:border-[#2878FF] focus:ring-1 focus:ring-[#2878FF] transition-colors placeholder:text-gray-600"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 bg-gray-800 accent-[#2878FF]"
              />
              <label htmlFor="remember" className="text-gray-400 text-sm cursor-pointer">
                Remember me for 30 days
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#2878FF] hover:bg-blue-600 disabled:opacity-60 text-white font-semibold rounded-xl py-3 text-sm transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in…
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-800 flex items-center gap-2 text-xs text-gray-600">
            <Lock className="w-3 h-3" />
            <span>256-bit encrypted • Private vault • No public access</span>
          </div>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          © 2027 WALLET PRO — All rights reserved
        </p>
      </div>
    </div>
  )
}
