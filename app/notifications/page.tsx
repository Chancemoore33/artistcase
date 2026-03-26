 'use client'

 import React, { useEffect, useMemo, useState } from 'react'
 import type { Notification } from '@/utils/notifications'
 import { getNotifications, markAllAsRead, markNotificationAsRead } from '@/utils/notifications'

 export default function NotificationsPage() {
   const [notifications, setNotifications] = useState<Notification[]>([])
   const [loading, setLoading] = useState(true)

   useEffect(() => {
     try {
       const notifs = getNotifications()
       setNotifications(notifs)
     } catch {
       setNotifications([])
     } finally {
       setLoading(false)
     }
   }, [])

   const unreadCount = useMemo(
     () => notifications.filter((n) => !n.read).length,
     [notifications],
   )

   const handleMarkAllRead = () => {
     try {
       markAllAsRead()
       setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
     } catch {
       // no-op
     }
   }

   const handleMarkRead = (id: string) => {
     try {
       markNotificationAsRead(id)
       setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
     } catch {
       // no-op
     }
   }

   return (
     <div className="min-h-screen bg-black text-white p-4">
       <div className="max-w-2xl mx-auto">
         <div className="flex items-center justify-between mb-4">
           <div>
             <h1 className="text-2xl font-bold">Notifications</h1>
             <p className="text-sm text-gray-400">
               {loading ? 'Loading…' : unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
             </p>
           </div>
           <button
             onClick={handleMarkAllRead}
             disabled={loading || unreadCount === 0}
             className="px-4 py-2 rounded-lg bg-white bg-opacity-10 disabled:opacity-50 disabled:cursor-not-allowed"
           >
             Mark all read
           </button>
         </div>

         <div className="space-y-3">
           {loading ? (
             <div className="text-gray-400">Please wait…</div>
           ) : notifications.length === 0 ? (
             <div className="text-gray-400">No notifications yet.</div>
           ) : (
             notifications.map((n) => (
               <div
                 key={n.id}
                 className={`rounded-xl border p-3 ${
                   n.read ? 'border-white/10 bg-white bg-opacity-5' : 'border-purple-500/40 bg-purple-500/10'
                 }`}
               >
                 <div className="flex items-start gap-3">
                   <div className="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center text-xl">
                     {n.avatar}
                   </div>
                   <div className="flex-1">
                     <div className="flex items-center justify-between gap-3">
                       <div className="font-semibold">
                         {n.displayName} <span className="text-gray-400 font-normal">@{n.username}</span>
                       </div>
                       {!n.read && (
                         <span className="text-xs font-bold text-purple-200 bg-purple-500/30 px-2 py-1 rounded-full">
                           New
                         </span>
                       )}
                     </div>
                     <div className="mt-1 text-sm text-gray-200">{n.message}</div>
                     <div className="mt-1 text-xs text-gray-400">
                       {n.timestamp instanceof Date ? n.timestamp.toLocaleString() : String(n.timestamp)}
                     </div>
                   </div>
                 </div>
                 {!n.read && (
                   <div className="mt-3">
                     <button
                       onClick={() => handleMarkRead(n.id)}
                       className="text-sm px-3 py-2 rounded-lg bg-white bg-opacity-10 hover:bg-opacity-20 transition-colors"
                     >
                       Mark as read
                     </button>
                   </div>
                 )}
               </div>
             ))
           )}
         </div>
       </div>
     </div>
   )
 }

