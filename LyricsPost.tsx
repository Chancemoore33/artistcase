'use client'

import React, { useState } from 'react'

interface LyricsPostProps {
  onLyricsSelect: (lyrics: string, songInfo: SongInfo) => void
}

export interface SongInfo {
  title: string
  artist: string
  lyrics: string
}

const LyricsPost: React.FC<LyricsPostProps> = ({ onLyricsSelect }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SongInfo[]>([])
  const [selectedSong, setSelectedSong] = useState<SongInfo | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  // Mock song database - In production, this would connect to a lyrics API
  const mockSongs: SongInfo[] = [
    {
      title: 'Upbeat Pop',
      artist: 'Artist 1',
      lyrics: `Verse 1:
Dancing through the night
Feeling so alive
Every moment's right
When you're by my side

Chorus:
This is our time to shine
Together we'll be fine
Upbeat pop, feel the beat
Move your feet, can't be beat

Verse 2:
Lights are shining bright
Music fills the air
Everything feels right
Nothing can compare`,
    },
    {
      title: 'Chill Vibes',
      artist: 'Artist 2',
      lyrics: `Verse 1:
Sitting by the window
Watching the world go by
Feeling so mellow
Under the evening sky

Chorus:
Chill vibes, take it slow
Let the moment flow
Relax and unwind
Peace of mind, you'll find

Verse 2:
No need to rush around
Just breathe and let it be
Chill vibes all around
Setting your spirit free`,
    },
    {
      title: 'Electronic Beat',
      artist: 'Artist 3',
      lyrics: `Verse 1:
Synthesizers pulse
Bass drops in the night
Electronic sounds
Everything feels right

Chorus:
Electronic beat
Feel it in your feet
Dance all night long
This is where you belong

Verse 2:
Digital dreams come true
In this electric space
The rhythm moves through you
At a perfect pace`,
    },
    {
      title: 'Hip Hop Flow',
      artist: 'Artist 4',
      lyrics: `Verse 1:
Yo, check the mic, one two
Got the flow, what you gonna do
Spitting bars, breaking through
Hip hop life, it's all true

Chorus:
Hip hop flow, can't be stopped
On the beat, never dropped
Rhythm and rhyme, all the time
This is my life, it's all mine

Verse 2:
From the streets to the stage
Turning every page
Hip hop culture, my heritage
Never fade, always engage`,
    },
    {
      title: 'Rock Anthem',
      artist: 'Artist 5',
      lyrics: `Verse 1:
Turn it up, let it roar
Rock and roll forevermore
Guitar screams, drums beat
Feel the power, can't be beat

Chorus:
Rock anthem, raise your hand
Together we will stand
Loud and proud, make it count
Rock and roll, no doubt

Verse 2:
Amplifiers cranked up high
Reaching for the sky
Rock anthem, never die
This is our battle cry`,
    },
    {
      title: 'Jazz Lounge',
      artist: 'Artist 6',
      lyrics: `Verse 1:
Smooth saxophone in the air
Jazz lounge, beyond compare
Sipping drinks, feeling fine
Everything's in perfect time

Chorus:
Jazz lounge, smooth and cool
Breaking every rule
Improvise, take a chance
In this musical dance

Verse 2:
Piano keys, soft and low
Jazz vibes, let it flow
In this lounge, we belong
Where the music is the song`,
    },
  ]

  const handleSearch = () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    // Simulate API call
    setTimeout(() => {
      const results = mockSongs.filter(
        (song) =>
          song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          song.artist.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setSearchResults(results)
      setIsSearching(false)
    }, 500)
  }

  const handleSelectSong = (song: SongInfo) => {
    setSelectedSong(song)
  }

  const handleUseLyrics = () => {
    if (selectedSong) {
      onLyricsSelect(selectedSong.lyrics, selectedSong)
    }
  }

  return (
    <div className="w-full space-y-4">
      <h3 className="text-white font-semibold mb-3">Add Song Lyrics</h3>

      {/* Search */}
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search for a song or artist..."
          className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          onClick={handleSearch}
          disabled={isSearching}
          className="px-6 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && !selectedSong && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {searchResults.map((song, index) => (
            <button
              key={index}
              onClick={() => handleSelectSong(song)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-white bg-opacity-10 active:bg-opacity-20 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500 rounded flex items-center justify-center">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                  </svg>
                </div>
                <div>
                  <div className="text-white font-medium">{song.title}</div>
                  <div className="text-gray-300 text-sm">{song.artist}</div>
                </div>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      )}

      {/* Selected Song Lyrics */}
      {selectedSong && (
        <div className="space-y-4">
          <div className="bg-purple-600 bg-opacity-30 rounded-lg p-4 border border-purple-500">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-white font-bold text-lg">{selectedSong.title}</h4>
                <p className="text-purple-200 text-sm">{selectedSong.artist}</p>
              </div>
              <button
                onClick={() => setSelectedSong(null)}
                className="text-gray-300 active:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="bg-black bg-opacity-30 rounded p-4 max-h-64 overflow-y-auto">
              <pre className="text-white text-sm whitespace-pre-wrap font-sans leading-relaxed">
                {selectedSong.lyrics}
              </pre>
            </div>
          </div>
          <button
            onClick={handleUseLyrics}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-700 active:to-purple-800 text-white rounded-lg font-bold transition-all"
          >
            Use These Lyrics
          </button>
        </div>
      )}

      {searchQuery && searchResults.length === 0 && !isSearching && (
        <div className="text-center text-gray-400 py-8">
          <p>No songs found. Try a different search term.</p>
        </div>
      )}
    </div>
  )
}

export default LyricsPost
