import { useState } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import GlassCard from '../ui/GlassCard'

export default function RoomChatPanel({ messages = [], onSendMessage, currentUser }) {
  const [text, setText] = useState('')

  const handleSend = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSendMessage?.(text.trim())
    setText('')
  }

  return (
    <GlassCard className="flex h-80 flex-col p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <MessageSquare className="h-4 w-4 text-indigo-400" />
        <span>Room Chat</span>
      </div>

      <div className="mb-3 flex-1 space-y-2 overflow-y-auto pr-1 text-sm">
        {messages.length === 0 ? (
          <p className="text-slate-500">No messages yet. Say hello to the room.</p>
        ) : (
          messages.map((msg, idx) => {
            const sender = msg.sender || msg.userName || 'Member'
            const isSelf = currentUser && (msg.userId === currentUser._id || sender === currentUser.name)
            return (
              <div
                key={msg._id || msg.id || idx}
                className={`rounded-xl px-3 py-2 ${
                  isSelf ? 'ml-6 bg-indigo-600/25 text-indigo-100' : 'mr-6 bg-white/5 text-slate-200'
                }`}
              >
                <div className="text-xs font-medium text-slate-400">{sender}</div>
                <div>{msg.text || msg.message}</div>
              </div>
            )
          })
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message study peers..."
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-3 py-2 text-white transition hover:bg-indigo-500"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </GlassCard>
  )
}