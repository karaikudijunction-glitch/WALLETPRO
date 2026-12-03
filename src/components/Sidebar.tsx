import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FolderOpen, Users, CreditCard, StickyNote,
  Lightbulb, Link2, FolderKanban, TrendingUp, Settings, Shield, ChevronLeft, ChevronRight, X
} from 'lucide-react'
import { cn } from '../lib/utils'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/documents', icon: FolderOpen, label: 'My Documents' },
  { to: '/people', icon: Users, label: 'People' },
  { to: '/bank-details', icon: CreditCard, label: 'Bank Details' },
  { to: '/notes', icon: StickyNote, label: 'My Notes' },
  { to: '/ideas', icon: Lightbulb, label: 'My Ideas' },
  { to: '/links', icon: Link2, label: 'External Links' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/finance', icon: TrendingUp, label: 'My Finance' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onToggle: () => void
  onCloseMobile: () => void
}

export default function Sidebar({ collapsed, mobileOpen, onToggle, onCloseMobile }: SidebarProps) {
  const isCompact = collapsed && !mobileOpen

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={cn(
        'bg-[#171717] flex flex-col h-full transition-all duration-300 ease-in-out shadow-xl',
        'fixed inset-y-0 left-0 z-50 w-64 md:static md:z-20',
        mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        isCompact ? 'md:w-16' : 'md:w-56'
      )}>
        {/* Logo */}
        <div className={cn(
          'flex items-center h-14 px-4 border-b border-gray-800 shrink-0',
          isCompact ? 'justify-center' : 'justify-between md:justify-start gap-2.5'
        )}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 bg-[#2878FF] rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
              <Shield className="w-4 h-4 text-white" />
            </div>
            {!isCompact && (
              <div className="flex items-baseline gap-0.5 overflow-hidden">
                <span className="text-white font-bold text-base tracking-tight">WALLET</span>
                <span className="text-[#2878FF] font-bold text-base tracking-tight"> PRO</span>
              </div>
            )}
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              title={isCompact ? label : undefined}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-[#2878FF] text-white shadow-md shadow-blue-500/20'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white',
                isCompact && 'justify-center'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!isCompact && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden md:flex absolute -right-3 top-16 w-6 h-6 bg-[#2878FF] rounded-full items-center justify-center shadow-md text-white hover:bg-blue-600 transition-colors z-30"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>

        {/* Bottom version */}
        {!isCompact && (
          <div className="p-4 border-t border-gray-800">
            <p className="text-gray-600 text-xs text-center">v1.0.0 · Secure Vault</p>
          </div>
        )}
      </aside>
    </>
  )
}
