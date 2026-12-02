import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isAfter, addDays } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | null | undefined, fmt = 'dd MMM yyyy') {
  if (!date) return '—'
  try {
    return format(new Date(date), fmt)
  } catch {
    return '—'
  }
}

export function timeAgo(date: string | null | undefined) {
  if (!date) return '—'
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return '—'
  }
}

export function isExpiringSoon(date: string | null | undefined, days = 90) {
  if (!date) return false
  try {
    const expiry = new Date(date)
    const future = addDays(new Date(), days)
    return isAfter(future, expiry) && isAfter(expiry, new Date())
  } catch {
    return false
  }
}

export function isExpired(date: string | null | undefined) {
  if (!date) return false
  try {
    return isAfter(new Date(), new Date(date))
  } catch {
    return false
  }
}

export function maskAccountNumber(num: string) {
  if (!num) return '—'
  if (num.length <= 4) return num
  return '*'.repeat(num.length - 4) + num.slice(-4)
}

export function formatCurrency(amount: number | null | undefined, currency = 'INR') {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount)
}

export function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export function getFavicon(url: string) {
  try {
    const domain = new URL(url).hostname
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
  } catch {
    return null
  }
}

export function truncate(str: string, length = 50) {
  if (!str) return ''
  return str.length > length ? str.substring(0, length) + '…' : str
}

export const RELATIONSHIPS = [
  'Myself', 'Father', 'Mother', 'Brother', 'Sister',
  'Family', 'Friend', 'Relative', 'Other'
]

export const DOC_CATEGORIES = {
  Identity: ['Aadhaar Card', 'PAN Card', 'Passport', 'Voter ID', 'Driving Licence', 'Other Identity Proof'],
  Education: ['Degree Certificate', 'Marksheets', 'Transfer Certificate', 'Other Certificates'],
  Personal: ['Birth Certificate', 'Marriage Certificate', 'Address Proof', 'Other Personal Documents'],
  Financial: ['Bank Statements', 'Passbook', 'Insurance Documents', 'Loan Documents'],
  Property: ['Property Documents', 'Land Registration', 'Rental Agreements'],
  Employment: ['Offer Letters', 'Experience Certificates', 'Salary Slips'],
  Custom: ['Other']
}

export const IDEA_STATUSES = ['New', 'Researching', 'Planned', 'In Progress', 'Completed', 'On Hold']
export const PROJECT_STATUSES = ['New', 'Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled']
export const IDEA_PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

export const LINK_CATEGORIES = [
  'Government', 'Banking', 'Education', 'Business',
  'Development Tools', 'Social Media', 'Personal', 'Custom'
]

export const ACCOUNT_TYPES = ['Savings', 'Current', 'Salary', 'Fixed Deposit', 'Recurring Deposit', 'Other']

export const STATUS_COLORS: Record<string, string> = {
  'New': 'bg-blue-100 text-blue-700',
  'Researching': 'bg-purple-100 text-purple-700',
  'Planned': 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-orange-100 text-orange-700',
  'Completed': 'bg-green-100 text-green-700',
  'On Hold': 'bg-gray-100 text-gray-700',
  'Planning': 'bg-indigo-100 text-indigo-700',
  'Cancelled': 'bg-red-100 text-red-700',
}
