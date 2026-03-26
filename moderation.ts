/**
 * Utility functions for user moderation - blocking and reporting
 */

const BLOCKED_USERS_STORAGE_KEY = 'artistcase-blocked-users'
const REPORTS_STORAGE_KEY = 'artistcase-reports'

export interface BlockedUser {
  username: string
  blockedAt: number
  reason?: string
}

export interface UserReport {
  id: string
  reportedUsername: string
  reason: ReportReason
  description?: string
  reportedAt: number
  status: 'pending' | 'reviewed' | 'resolved'
}

export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'hate-speech'
  | 'inappropriate-content'
  | 'fake-account'
  | 'intellectual-property'
  | 'violence'
  | 'other'

export const REPORT_REASONS: { value: ReportReason; label: string; description: string }[] = [
  {
    value: 'spam',
    label: 'Spam',
    description: 'Repetitive, unwanted, or unsolicited messages',
  },
  {
    value: 'harassment',
    label: 'Harassment or Bullying',
    description: 'Targeted harassment, threats, or bullying behavior',
  },
  {
    value: 'hate-speech',
    label: 'Hate Speech',
    description: 'Content that attacks or incites hatred against a group',
  },
  {
    value: 'inappropriate-content',
    label: 'Inappropriate Content',
    description: 'Content that violates community guidelines',
  },
  {
    value: 'fake-account',
    label: 'Fake Account',
    description: 'Impersonation or fake account',
  },
  {
    value: 'intellectual-property',
    label: 'Intellectual Property',
    description: 'Copyright or trademark violation',
  },
  {
    value: 'violence',
    label: 'Violence or Threats',
    description: 'Threats of violence or dangerous behavior',
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Other reason not listed above',
  },
]

/**
 * Get list of blocked usernames
 */
export function getBlockedUsers(): string[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(BLOCKED_USERS_STORAGE_KEY)
    if (!stored) return []
    
    const blocked: BlockedUser[] = JSON.parse(stored)
    return blocked.map((user) => user.username)
  } catch (e) {
    // Failed to load blocked users - will retry
    return []
  }
}

/**
 * Check if a user is blocked
 */
export function isBlocked(username: string): boolean {
  const blocked = getBlockedUsers()
  return blocked.includes(username)
}

/**
 * Block a user
 */
export function blockUser(username: string, reason?: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(BLOCKED_USERS_STORAGE_KEY)
    const blocked: BlockedUser[] = stored ? JSON.parse(stored) : []
    
    // Check if already blocked
    if (blocked.some((user) => user.username === username)) {
      return
    }
    
    // Add to blocked list
    blocked.push({
      username,
      blockedAt: Date.now(),
      reason,
    })
    
    localStorage.setItem(BLOCKED_USERS_STORAGE_KEY, JSON.stringify(blocked))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('user-blocked', { detail: { username } }))
  } catch (e) {
    // Failed to block user - handled gracefully
  }
}

/**
 * Unblock a user
 */
export function unblockUser(username: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(BLOCKED_USERS_STORAGE_KEY)
    if (!stored) return
    
    const blocked: BlockedUser[] = JSON.parse(stored)
    const updated = blocked.filter((user) => user.username !== username)
    
    localStorage.setItem(BLOCKED_USERS_STORAGE_KEY, JSON.stringify(updated))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('user-unblocked', { detail: { username } }))
  } catch (e) {
    // Failed to unblock user - handled gracefully
  }
}

/**
 * Report a user
 */
export function reportUser(
  reportedUsername: string,
  reason: ReportReason,
  description?: string
): UserReport {
  if (typeof window === 'undefined') {
    throw new Error('Cannot report user outside of browser context')
  }
  
  try {
    const stored = localStorage.getItem(REPORTS_STORAGE_KEY)
    const reports: UserReport[] = stored ? JSON.parse(stored) : []
    
    const report: UserReport = {
      id: `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      reportedUsername,
      reason,
      description,
      reportedAt: Date.now(),
      status: 'pending',
    }
    
    reports.push(report)
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports))
    
    // Dispatch event to notify other components
    window.dispatchEvent(
      new CustomEvent('user-reported', {
        detail: { username: reportedUsername, reportId: report.id },
      })
    )
    
    // In a real app, you would send this to your backend/server
    // User report stored
    
    return report
  } catch (e) {
    // Failed to report user - handled gracefully
    throw e
  }
}

/**
 * Get all reports for a user (admin function - in real app, this would be server-side)
 */
export function getUserReports(username: string): UserReport[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(REPORTS_STORAGE_KEY)
    if (!stored) return []
    
    const reports: UserReport[] = JSON.parse(stored)
    return reports.filter((report) => report.reportedUsername === username)
  } catch (e) {
    console.error('Failed to get user reports', e)
    return []
  }
}

/**
 * Get all reports (admin function - in real app, this would be server-side)
 */
export function getAllReports(): UserReport[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(REPORTS_STORAGE_KEY)
    if (!stored) return []
    
    return JSON.parse(stored)
  } catch (e) {
    console.error('Failed to get all reports', e)
    return []
  }
}
