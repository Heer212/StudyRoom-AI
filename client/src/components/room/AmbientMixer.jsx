import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import GlassCard from '../ui/GlassCard'

const TRACKS = [
  { id: 'rain', label: 'Soft Rain' },
  { id: 'cafe', label: 'Study Cafe' },
  { id: 'lofi', label: 'Night Lo-Fi' },
]

export default function AmbientMixer() {
  const [volumes, setVolumes] = useState({ rain: 40, cafe: 0, lofi: 0 })

  const updateVolume = (id, value) => {
    setVolumes((prev) => ({ ...prev, [id]: Number(value) }))
  }

  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
        <Volume2 className="h-4 w-4 text-indigo-400" />
        <span>Ambient Soundscape</span>
      </div>
      <div className="space-y-3">
        {TRACKS.map((track) => (
          <div key={track.id} className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300">
              <span>{track.label}</span>
              <span>{volumes[track.id]}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volumes[track.id]}
              onChange={(e) => updateVolume(track.id, e.target.value)}
              className="w-full accent-indigo-500"
            />
          </div>
        ))}
      </div>
    </GlassCard>
  )
}