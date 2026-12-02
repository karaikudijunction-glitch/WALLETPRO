import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import {
  FolderOpen, Users, CreditCard, StickyNote, Lightbulb, Link2,
  FolderKanban, Plus, TrendingUp, FileText, Clock, ArrowRight,
  AlertTriangle
} from 'lucide-react'
import { formatDate, isExpiringSoon, isExpired, timeAgo, STATUS_COLORS, cn } from '../lib/utils'
import toast from 'react-hot-toast'

interface Stats {
  documents: number
  people: number
  bankAccounts: number
  notes: number
  ideas: number
  links: number
  projects: number
}

interface RecentDoc {
  id: string; name: string; category: string; created_at: string; expiry_date: string | null
  people?: { full_name: string } | null
}
interface RecentPerson {
  id: string; full_name: string; relationship: string; created_at: string
}
interface RecentNote {
  id: string; title: string; created_at: string; is_pinned: boolean
}
interface FavLink {
  id: string; title: string; url: string; category: string | null; favicon_url: string | null
}
interface RecentProject {
  id: string; title: string; status: string; deadline: string | null; updated_at: string
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats>({ documents: 0, people: 0, bankAccounts: 0, notes: 0, ideas: 0, links: 0, projects: 0 })
  const [recentDocs, setRecentDocs] = useState<RecentDoc[]>([])
  const [recentPeople, setRecentPeople] = useState<RecentPerson[]>([])
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([])
  const [favLinks, setFavLinks] = useState<FavLink[]>([])
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchAll()
  }, [user])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [docsRes, peopleRes, bankRes, notesRes, ideasRes, linksRes, projectsRes] = await Promise.all([
        supabase.from('documents').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('people').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('bank_accounts').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', user!.id).eq('is_archived', false),
        supabase.from('ideas').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('external_links').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
      ])

      setStats({
        documents: docsRes.count || 0,
        people: peopleRes.count || 0,
        bankAccounts: bankRes.count || 0,
        notes: notesRes.count || 0,
        ideas: ideasRes.count || 0,
        links: linksRes.count || 0,
        projects: projectsRes.count || 0,
      })

      const [rd, rp, rn, fl, rpj] = await Promise.all([
        supabase.from('documents').select('id,name,category,created_at,expiry_date,people(full_name)').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('people').select('id,full_name,relationship,created_at').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(4),
        supabase.from('notes').select('id,title,created_at,is_pinned').eq('user_id', user!.id).eq('is_archived', false).order('created_at', { ascending: false }).limit(4),
        supabase.from('external_links').select('id,title,url,category,favicon_url').eq('user_id', user!.id).eq('is_favorite', true).limit(6),
        supabase.from('projects').select('id,title,status,deadline,updated_at').eq('user_id', user!.id).order('updated_at', { ascending: false }).limit(5),
      ])

      setRecentDocs((rd.data || []) as unknown as RecentDoc[])
      setRecentPeople((rp.data || []) as RecentPerson[])
      setRecentNotes((rn.data || []) as RecentNote[])
      setFavLinks((fl.data || []) as FavLink[])
      setRecentProjects((rpj.data || []) as RecentProject[])
    } catch {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Documents', value: stats.documents, icon: FolderOpen, color: 'text-blue-600 bg-blue-50', to: '/documents' },
    { label: 'Total People', value: stats.people, icon: Users, color: 'text-purple-600 bg-purple-50', to: '/people' },
    { label: 'Bank Accounts', value: stats.bankAccounts, icon: CreditCard, color: 'text-green-600 bg-green-50', to: '/bank-details' },
    { label: 'Total Notes', value: stats.notes, icon: StickyNote, color: 'text-yellow-600 bg-yellow-50', to: '/notes' },
    { label: 'Saved Ideas', value: stats.ideas, icon: Lightbulb, color: 'text-orange-600 bg-orange-50', to: '/ideas' },
    { label: 'Saved Links', value: stats.links, icon: Link2, color: 'text-pink-600 bg-pink-50', to: '/links' },
    { label: 'Active Projects', value: stats.projects, icon: FolderKanban, color: 'text-indigo-600 bg-indigo-50', to: '/projects' },
  ]

  const quickActions = [
    { label: 'Add Document', icon: FolderOpen, to: '/documents?action=add', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200' },
    { label: 'Add Person', icon: Users, to: '/people?action=add', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200' },
    { label: 'Create Note', icon: StickyNote, to: '/notes?action=add', color: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border-yellow-200' },
    { label: 'Add Idea', icon: Lightbulb, to: '/ideas?action=add', color: 'bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200' },
    { label: 'Save Link', icon: Link2, to: '/links?action=add', color: 'bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200' },
    { label: 'Add Project', icon: FolderKanban, to: '/projects?action=add', color: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200' },
  ]

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2878FF] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#171717]">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Welcome back — here's your vault overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {statCards.map(card => {
          const Icon = card.icon
          return (
            <Link key={card.label} to={card.to}
              className="bg-white rounded-xl p-4 border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
              <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center mb-3', card.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold text-[#171717]">{card.value}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-tight">{card.label}</p>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-2">
          {quickActions.map(action => {
            const Icon = action.icon
            return (
              <Link key={action.label} to={action.to}
                className={cn('flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all', action.color)}>
                <Plus className="w-3.5 h-3.5" />
                <Icon className="w-3.5 h-3.5" />
                {action.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Recent Documents */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" />
              Recent Documents
            </h2>
            <Link to="/documents" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentDocs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No documents yet</p>
          ) : (
            <div className="space-y-3">
              {recentDocs.map(doc => {
                const expired = isExpired(doc.expiry_date)
                const expiring = !expired && isExpiringSoon(doc.expiry_date)
                return (
                  <div key={doc.id} className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                        <FolderOpen className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171717] truncate">{doc.name}</p>
                        <p className="text-xs text-gray-400">{doc.category}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {expired && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">Expired</span>}
                      {expiring && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle className="w-2.5 h-2.5" />Expiring</span>}
                      {!expired && !expiring && <p className="text-xs text-gray-400">{timeAgo(doc.created_at)}</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent People */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" />
              Recent People
            </h2>
            <Link to="/people" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentPeople.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No people added yet</p>
          ) : (
            <div className="space-y-3">
              {recentPeople.map(person => (
                <div key={person.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                    <span className="text-purple-700 text-sm font-semibold">{person.full_name[0]}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#171717] truncate">{person.full_name}</p>
                    <p className="text-xs text-gray-400">{person.relationship}</p>
                  </div>
                  <p className="text-xs text-gray-400 shrink-0">{timeAgo(person.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notes */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-yellow-500" />
              Recent Notes
            </h2>
            <Link to="/notes" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentNotes.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No notes yet</p>
          ) : (
            <div className="space-y-3">
              {recentNotes.map(note => (
                <div key={note.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-yellow-50 flex items-center justify-center shrink-0">
                    <StickyNote className="w-3.5 h-3.5 text-yellow-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#171717] truncate">{note.title}</p>
                    <p className="text-xs text-gray-400">{timeAgo(note.created_at)}</p>
                  </div>
                  {note.is_pinned && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full">Pinned</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Favorite Links */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-pink-500" />
              Favorite Links
            </h2>
            <Link to="/links" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {favLinks.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No favorite links yet</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {favLinks.map(link => (
                <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all group">
                  {link.favicon_url ? (
                    <img src={link.favicon_url} alt="" className="w-4 h-4 rounded" />
                  ) : (
                    <Link2 className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-xs font-medium text-[#171717] truncate group-hover:text-[#2878FF]">{link.title}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-indigo-500" />
              Recent Projects
            </h2>
            <Link to="/projects" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No projects yet</p>
          ) : (
            <div className="space-y-3">
              {recentProjects.map(proj => (
                <div key={proj.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#171717] truncate">{proj.title}</p>
                    {proj.deadline && (
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> {formatDate(proj.deadline)}
                      </p>
                    )}
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium shrink-0', STATUS_COLORS[proj.status] || 'bg-gray-100 text-gray-700')}>
                    {proj.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Finance summary */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              Finance Overview
            </h2>
            <Link to="/finance" className="text-xs text-[#2878FF] hover:underline flex items-center gap-1">
              Full report <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="text-center py-6">
            <TrendingUp className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Go to Finance module to view reports</p>
            <Link to="/finance" className="text-[#2878FF] text-xs mt-1 inline-block hover:underline">Open Finance →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
