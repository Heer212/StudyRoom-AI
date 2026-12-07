import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, Timer } from 'lucide-react'
import GlassCard from '../ui/GlassCard'

export default function PomodoroPanel({ focusMinutes = 25, breakMinutes = 5 }) {
  const [mode, setMode] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(focusMinutes * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    setRunning(false)
    setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60)
  }, [mode, focusMinutes, breakMinutes])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Timer className="h-4 w-4 text-indigo-400" />
          <span>Focus Timer</span>
        </div>
        <div className="flex rounded-xl bg-white/5 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('focus')}
            className={`rounded-lg px-2.5 py-1 transition ${
              mode === 'focus' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => setMode('break')}
            className={`rounded-lg px-2.5 py-1 transition ${
              mode === 'break' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Break
          </button>
        </div>
      </div>

      <div className="my-4 text-center font-mono text-4xl font-bold tracking-wider text-white">
        {mins}:{secs}
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((prev) => !prev)}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{running ? 'Pause' : 'Start'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false)
            setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60)
          }}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </GlassCard>
  )
}