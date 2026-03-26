/**
 * Utility functions for handling mentions and tags
 */

/**
 * Extract mentions from text (e.g., @username)
 */
export function extractMentions(text: string): string[] {
  const mentionRegex = /@([a-zA-Z0-9_.]+)/g
  const mentions: string[] = []
  let match

  while ((match = mentionRegex.exec(text)) !== null) {
    const username = match[1]
    if (!mentions.includes(username)) {
      mentions.push(username)
    }
  }

  return mentions
}

/**
 * Extract tags from text (e.g., #tagname)
 */
export function extractTags(text: string): string[] {
  const tagRegex = /#([a-zA-Z0-9_]+)/g
  const tags: string[] = []
  let match

  while ((match = tagRegex.exec(text)) !== null) {
    const tag = match[1].toLowerCase()
    if (!tags.includes(tag)) {
      tags.push(tag)
    }
  }

  return tags
}

/**
 * Extract both mentions and tags from text
 */
export function extractMentionsAndTags(text: string): {
  mentions: string[]
  tags: string[]
} {
  return {
    mentions: extractMentions(text),
    tags: extractTags(text),
  }
}

/**
 * Notify users when they are mentioned or tagged
 * Note: Import createNotification dynamically to avoid circular dependencies
 */
export function notifyMentionsAndTags(
  text: string,
  postAuthor: string,
  postAuthorDisplayName: string,
  postAuthorAvatar: string,
  postId: string,
  contentType: 'post' | 'story' | 'comment' | 'video' = 'post'
): void {
  if (typeof window === 'undefined') return

  // Dynamic import to avoid circular dependencies
  import('@/utils/notifications').then(({ createNotification }) => {
    const mentions = extractMentions(text)
    const tags = extractTags(text)

    // Notify mentioned users
    mentions.forEach((username) => {
      // Don't notify if mentioning yourself
      if (username === postAuthor || username === 'currentuser') {
        return
      }

      createNotification({
        type: 'mention',
        username: postAuthor,
        displayName: postAuthorDisplayName || postAuthor,
        avatar: postAuthorAvatar || '👤',
        message: `mentioned you in a ${contentType}`,
        postId: postId,
        videoId: contentType === 'video' ? postId : undefined,
        storyId: contentType === 'story' ? postId : undefined,
      })
    })

    // Notify tagged users if tag matches a username format
    // In a real app, you'd check if tag matches actual usernames
    tags.forEach((tag) => {
      // Check if tag looks like a username (could be used to tag users)
      // For now, we'll just log it
      // Tag used in post
    })
  }).catch((error) => {
    // Failed to import notification utils - handled gracefully
  })
}
