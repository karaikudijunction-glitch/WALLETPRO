import { useAuth } from '../contexts/AuthContext'
import { Bell, LogOut, Menu, User } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface TopBarProps {
  onToggleSidebar: () => void
}

export default function TopBar({ onToggleSidebar }: TopBarProps) {
  const { profile, signOut } = useAuth()
  const [showMenu, setShowMenu] = useState(false)

  const handleLogout = async () => {
    setShowMenu(false)
    await signOut()
    toast.success('Signed out successfully')
  }

  return (
    <header className="h-14 bg-[#171717] border-b border-gray-800 flex items-center justify-between px-4 shrink-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-800"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-white text-sm font-medium">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-800 transition-colors relative">
          <Bell className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <div className="w-7 h-7 bg-[#2878FF] rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-gray-200 text-sm font-medium hidden sm:block">
              {profile?.full_name || 'Admin'}
            </span>
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-full mt-1 w-48 bg-[#1a1a1a] border border-gray-700 rounded-xl shadow-xl z-20 py-1 overflow-hidden">
                <div className="px-3 py-2 border-b border-gray-800">
                  <p className="text-white text-sm font-medium">{profile?.full_name || 'Admin'}</p>
                  <p className="text-gray-500 text-xs">{profile?.email || ''}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-red-400 hover:bg-gray-800 text-sm transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
