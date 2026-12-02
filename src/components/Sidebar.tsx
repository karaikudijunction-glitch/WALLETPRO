import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FolderOpen, Users, CreditCard, StickyNote,
  Lightbulb, Link2, FolderKanban, TrendingUp, Settings, Shield, ChevronLeft, ChevronRight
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
  onToggle: () => void
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside className={cn(
      'bg-[#171717] flex flex-col h-full transition-all duration-300 ease-in-out relative z-20 shadow-xl',
      collapsed ? 'w-16' : 'w-56'
    )}>
      {/* Logo */}
      <div className={cn(
        'flex items-center h-14 px-4 border-b border-gray-800 shrink-0',
        collapsed ? 'justify-center' : 'gap-2.5'
      )}>
        <div className="w-8 h-8 bg-[#2878FF] rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
          <Shield className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="flex items-baseline gap-0.5 overflow-hidden">
            <span className="text-white font-bold text-base tracking-tight">WALLET</span>
            <span className="text-[#2878FF] font-bold text-base tracking-tight"> PRO</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
              isActive
                ? 'bg-[#2878FF] text-white shadow-md shadow-blue-500/20'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white',
              collapsed && 'justify-center'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 w-6 h-6 bg-[#2878FF] rounded-full flex items-center justify-center shadow-md text-white hover:bg-blue-600 transition-colors z-30"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>

      {/* Bottom version */}
      {!collapsed && (
        <div className="p-4 border-t border-gray-800">
          <p className="text-gray-600 text-xs text-center">v1.0.0 · Secure Vault</p>
        </div>
      )}
    </aside>
  )
}
