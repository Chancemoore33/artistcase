// Search utilities and mock data

export interface SearchUser {
  id: string
  username: string
  displayName: string
  avatar: string
  followers: number
  following: number
  posts: number
  isVerified?: boolean
}

export interface SearchSong {
  id: string
  name: string
  artist: string
  duration: string
  plays: number
  genre?: string
  coverImage?: string
  taggedArtists?: string[]
}

export interface SearchHashtag {
  id: string
  tag: string
  posts: number
  trending?: boolean
}

export interface SearchResult {
  users: SearchUser[]
  songs: SearchSong[]
  hashtags: SearchHashtag[]
}

// Mock users data
const mockUsers: SearchUser[] = [
  {
    id: 'user1',
    username: 'artist1',
    displayName: 'Digital Artist',
    avatar: '🎨',
    followers: 12500,
    following: 450,
    posts: 234,
    isVerified: true,
  },
  {
    id: 'user2',
    username: 'musicproducer',
    displayName: 'Music Producer',
    avatar: '🎵',
    followers: 8900,
    following: 320,
    posts: 156,
    isVerified: true,
  },
  {
    id: 'user3',
    username: 'videographer',
    displayName: 'Video Creator',
    avatar: '🎬',
    followers: 15600,
    following: 567,
    posts: 412,
    isVerified: false,
  },
  {
    id: 'user4',
    username: 'photographer',
    displayName: 'Professional Photographer',
    avatar: '📸',
    followers: 23400,
    following: 890,
    posts: 678,
    isVerified: true,
  },
  {
    id: 'user5',
    username: 'painter',
    displayName: 'Oil Painter',
    avatar: '🖌️',
    followers: 6700,
    following: 234,
    posts: 123,
    isVerified: false,
  },
  {
    id: 'user6',
    username: 'beatmaker',
    displayName: 'Beat Maker',
    avatar: '🎹',
    followers: 9800,
    following: 345,
    posts: 289,
    isVerified: true,
  },
  {
    id: 'user7',
    username: 'designer',
    displayName: 'Graphic Designer',
    avatar: '✨',
    followers: 11200,
    following: 456,
    posts: 334,
    isVerified: true,
  },
  {
    id: 'user8',
    username: 'animator',
    displayName: '2D Animator',
    avatar: '🎭',
    followers: 7800,
    following: 278,
    posts: 167,
    isVerified: false,
  },
]

// Mock songs data
const mockSongs: SearchSong[] = [
  {
    id: 'song1',
    name: 'Upbeat Pop',
    artist: 'Artist 1',
    duration: '3:24',
    plays: 125000,
    genre: 'Pop',
  },
  {
    id: 'song2',
    name: 'Chill Vibes',
    artist: 'Music Producer',
    duration: '4:12',
    plays: 89000,
    genre: 'Chill',
  },
  {
    id: 'song3',
    name: 'Electronic Beat',
    artist: 'Beat Maker',
    duration: '3:45',
    plays: 234000,
    genre: 'Electronic',
  },
  {
    id: 'song4',
    name: 'Hip Hop Flow',
    artist: 'Rapper Pro',
    duration: '3:56',
    plays: 167000,
    genre: 'Hip Hop',
  },
  {
    id: 'song5',
    name: 'Ambient Dreams',
    artist: 'Sound Designer',
    duration: '5:30',
    plays: 56000,
    genre: 'Ambient',
  },
  {
    id: 'song6',
    name: 'Rock Anthem',
    artist: 'Rock Band',
    duration: '4:05',
    plays: 189000,
    genre: 'Rock',
  },
  {
    id: 'song7',
    name: 'Jazz Smooth',
    artist: 'Jazz Musician',
    duration: '4:32',
    plays: 72000,
    genre: 'Jazz',
  },
  {
    id: 'song8',
    name: 'EDM Drop',
    artist: 'EDM Producer',
    duration: '3:18',
    plays: 298000,
    genre: 'EDM',
  },
  {
    id: 'song9',
    name: 'Acoustic Guitar',
    artist: 'Acoustic Artist',
    duration: '3:55',
    plays: 94000,
    genre: 'Acoustic',
  },
  {
    id: 'song10',
    name: 'R&B Groove',
    artist: 'R&B Singer',
    duration: '4:20',
    plays: 145000,
    genre: 'R&B',
  },
]

// Mock hashtags data
const mockHashtags: SearchHashtag[] = [
  { id: 'tag1', tag: 'digitalart', posts: 125000, trending: true },
  { id: 'tag2', tag: 'musicproduction', posts: 89000, trending: true },
  { id: 'tag3', tag: 'videography', posts: 234000, trending: false },
  { id: 'tag4', tag: 'photography', posts: 456000, trending: true },
  { id: 'tag5', tag: 'painting', posts: 67000, trending: false },
  { id: 'tag6', tag: 'beatmaking', posts: 123000, trending: true },
  { id: 'tag7', tag: 'graphicdesign', posts: 189000, trending: false },
  { id: 'tag8', tag: 'animation', posts: 78000, trending: false },
  { id: 'tag9', tag: 'creative', posts: 345000, trending: true },
  { id: 'tag10', tag: 'artist', posts: 567000, trending: true },
  { id: 'tag11', tag: 'music', posts: 890000, trending: true },
  { id: 'tag12', tag: 'art', posts: 678000, trending: true },
  { id: 'tag13', tag: 'design', posts: 234000, trending: false },
  { id: 'tag14', tag: 'creativity', posts: 156000, trending: false },
  { id: 'tag15', tag: 'inspiration', posts: 445000, trending: true },
]

// Search function
export const search = (query: string): SearchResult => {
  if (!query.trim()) {
    return {
      users: [],
      songs: [],
      hashtags: [],
    }
  }

  const searchLower = query.toLowerCase().trim()
  const searchTerm = searchLower.replace(/^[@#]/, '') // Remove @ and # prefixes

  // Search users
  const users = mockUsers.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm) ||
      user.displayName.toLowerCase().includes(searchTerm)
  )

  // Search songs
  const songs = mockSongs.filter(
    (song) =>
      song.name.toLowerCase().includes(searchTerm) ||
      song.artist.toLowerCase().includes(searchTerm) ||
      song.genre?.toLowerCase().includes(searchTerm)
  )

  // Search hashtags
  const hashtags = mockHashtags.filter((hashtag) =>
    hashtag.tag.toLowerCase().includes(searchTerm)
  )

  return {
    users,
    songs,
    hashtags,
  }
}

// Get trending hashtags
export const getTrendingHashtags = (): SearchHashtag[] => {
  return mockHashtags.filter((tag) => tag.trending).sort((a, b) => b.posts - a.posts)
}

// Get popular songs
export const getPopularSongs = (): SearchSong[] => {
  return [...mockSongs].sort((a, b) => b.plays - a.plays).slice(0, 10)
}

// Get suggested users
export const getSuggestedUsers = (): SearchUser[] => {
  return [...mockUsers]
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 10)
}
