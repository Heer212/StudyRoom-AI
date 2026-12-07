import { useState } from 'react'
import { Sparkles, Send } from 'lucide-react'
import GlassCard from '../ui/GlassCard'

export default function AiCopilotPanel({ onAskAi, loading = false }) {
  const [prompt, setPrompt] = useState('')
  const [reply, setReply] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return
    if (onAskAi) {
      const result = await onAskAi(prompt.trim())
      if (result) setReply(result)
    } else {
      setReply(`Quick study outline for "${prompt.trim()}" — wire your /api/ai endpoint in onAskAi.`)
    }
    setPrompt('')
  }

  return (
    <GlassCard className="flex flex-col p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <Sparkles className="h-4 w-4 text-indigo-400" />
        <span>AI Study Copilot</span>
      </div>

      <div className="mb-3 min-h-[96px] rounded-xl border border-white/10 bg-black/25 p-3 text-sm text-slate-300">
        {loading ? 'Thinking...' : reply || 'Ask for a concept summary, flashcards, or quick quiz.'}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask about your topic..."
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-3 py-2 text-white transition hover:bg-indigo-500 disabled:opacity-50"
          aria-label="Send prompt"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </GlassCard>
  )
}