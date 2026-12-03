import { useAuth } from '../contexts/AuthContext'
import { Bell, Download, LogOut, Menu, Shield, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface TopBarProps {
  onToggleSidebar: () => void
}

export default function TopBar({ onToggleSidebar }: TopBarProps) {
  const { profile, signOut } = useAuth()
  const [showMenu, setShowMenu] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const installedHandler = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', installedHandler)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installedHandler)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
      toast.success('Wallet Pro installed!')
    }
  }

  const handleLogout = async () => {
    setShowMenu(false)
    await signOut()
    toast.success('Signed out successfully')
  }

  return (
    <header className="h-14 bg-[#171717] border-b border-gray-800 flex items-center justify-between px-3 sm:px-4 shrink-0 z-10">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-gray-800"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5 md:hidden">
          <div className="w-6 h-6 bg-[#2878FF] rounded-md flex items-center justify-center shrink-0">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-tight">
            WALLET <span className="text-[#2878FF]">PRO</span>
          </span>
        </div>
        <div className="hidden md:block">
          <p className="text-white text-sm font-medium truncate">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {installPrompt && (
          <button
            onClick={handleInstall}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2878FF]/15 text-[#60A5FA] hover:bg-[#2878FF]/25 text-xs font-medium transition-colors"
            title="Install Wallet Pro as an app shortcut"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Install App</span>
            <span className="sm:hidden">Install</span>
          </button>
        )}

        <button
          aria-label="Notifications"
          className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-800 transition-colors relative"
        >
          <Bell className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 pl-2 pr-2 sm:pr-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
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
                  <p className="text-white text-sm font-medium truncate">{profile?.full_name || 'Admin'}</p>
                  <p className="text-gray-500 text-xs truncate">{profile?.email || ''}</p>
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
