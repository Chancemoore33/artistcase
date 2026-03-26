
 'use client'

 import React from 'react'
 import { useRouter } from 'next/navigation'
 import PlaylistManager from '@/components/PlaylistManager'

 export default function PlaylistPage() {
   const router = useRouter()

   return (
     <div className="min-h-screen bg-black text-white p-4">
       <div className="max-w-2xl mx-auto">
         <div className="flex items-center justify-between mb-4">
           <button
             onClick={() => router.push('/')}
             className="px-3 py-2 rounded-lg bg-white bg-opacity-10 hover:bg-opacity-20 transition-colors"
           >
             Back
           </button>
           <h1 className="text-2xl font-bold">Playlist</h1>
           <div className="w-[64px]" />
         </div>

         <div className="rounded-2xl border border-white/10 bg-white bg-opacity-5 p-4">
           <PlaylistManager />
         </div>
       </div>
     </div>
   )
 }

