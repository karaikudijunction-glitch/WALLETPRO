import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import { useState } from 'react'

export default function Layout() {
  const { session, loading } = useAuth()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (loading) return (
    <div className="min-h-[100dvh] bg-[#F4F5F7] flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Loading Wallet Pro…</p>
      </div>
    </div>
  )

  if (!session) return <Navigate to="/login" replace />

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#F4F5F7]">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          onToggleSidebar={() => {
            if (window.innerWidth < 768) {
              setMobileMenuOpen(prev => !prev)
            } else {
              setSidebarCollapsed(prev => !prev)
            }
          }}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
