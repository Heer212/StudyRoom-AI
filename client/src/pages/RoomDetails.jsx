import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  Upload,
  FileText,
  Image as ImageIcon,
  File,
  Download,
  Shield,
  Send,
  Sparkles,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { socket } from '../socket'
import GlassCard from '../components/ui/GlassCard'

const AI_MODES = [
  { id: 'ask', label: 'Ask' },
  { id: 'explain', label: 'Explain simply' },
  { id: 'summarize', label: 'Summarize' },
  { id: 'quiz', label: 'Quiz me' },
  { id: 'practice', label: 'Practice questions' },
  { id: 'plan', label: 'Study plan' },
]

function getFileIcon(fileType) {
  if (!fileType) return File
  if (fileType.startsWith('image/')) return ImageIcon
  if (fileType === 'application/pdf') return FileText
  return File
}

function RoomDetails() {
  const user = useAuthStore((state) => state.user)
  const { id } = useParams()
  const navigate = useNavigate()

  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)

  const [plan, setPlan] = useState(null)
  const [planLoading, setPlanLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [showPlanForm, setShowPlanForm] = useState(false)
  const [weeks, setWeeks] = useState([{ title: '', tasksText: '' }])

  const [resources, setResources] = useState([])
  const [resourcesLoading, setResourcesLoading] = useState(true)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadFile, setUploadFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const chatEndRef = useRef(null)

  const [aiMessages, setAiMessages] = useState([])
  const [aiInput, setAiInput] = useState('')
  const [aiMode, setAiMode] = useState('ask')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiLimitHit, setAiLimitHit] = useState(false)
  const [aiUsage, setAiUsage] = useState(null)
  const aiEndRef = useRef(null)

  const fetchRoom = () => {
    axios
      .get(`/api/rooms/${id}`)
      .then((res) => setRoom(res.data))
      .catch(() => setRoom(null))
      .finally(() => setLoading(false))
  }

  const fetchPlan = () => {
    axios
      .get(`/api/plans/${id}`)
      .then((res) => setPlan(res.data))
      .catch(() => setPlan(null))
      .finally(() => setPlanLoading(false))
  }

  const fetchResources = () => {
    axios
      .get(`/api/resources/${id}`)
      .then((res) => setResources(res.data))
      .catch(() => setResources([]))
      .finally(() => setResourcesLoading(false))
  }

  useEffect(() => {
    fetchRoom()
    fetchPlan()
    fetchResources()
  }, [id])

  useEffect(() => {
    axios.get(`/api/messages/${id}`).then((res) => setMessages(res.data)).catch(() => {})

    socket.emit('joinRoom', id)

    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message])
    }

    socket.on('receiveMessage', handleReceiveMessage)

    return () => {
      socket.emit('leaveRoom', id)
      socket.off('receiveMessage', handleReceiveMessage)
    }
  }, [id])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleJoin = async () => {
    setJoining(true)
    try {
      const res = await axios.post(`/api/rooms/${id}/join`)
      setRoom(res.data)
    } catch (err) {
      console.error('Failed to join room:', err.response?.data?.error || err.message)
    } finally {
      setJoining(false)
    }
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!messageInput.trim()) return

    socket.emit('sendMessage', {
      roomId: id,
      content: messageInput,
      sender: user,
    })
    setMessageInput('')
  }

  const addWeek = () => setWeeks([...weeks, { title: '', tasksText: '' }])
  const removeWeek = (i) => setWeeks(weeks.filter((_, idx) => idx !== i))
  const updateWeek = (i, field, value) => {
    const copy = [...weeks]
    copy[i][field] = value
    setWeeks(copy)
  }

  const handleCreatePlan = async (e) => {
    e.preventDefault()
    const payload = weeks
      .filter((w) => w.title.trim())
      .map((w) => ({
        title: w.title,
        tasks: w.tasksText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((title) => ({ title })),
      }))

    try {
      const res = await axios.post(`/api/plans/${id}`, { weeks: payload })
      setPlan(res.data)
      setShowPlanForm(false)
    } catch (err) {
      console.error('Failed to create plan:', err.response?.data?.error || err.message)
    }
  }

  const toggleTask = async (weekId, taskId) => {
    try {
      const res = await axios.patch(`/api/plans/${plan._id}/weeks/${weekId}/tasks/${taskId}/toggle`)
      setPlan(res.data)
    } catch (err) {
      console.error('Failed to toggle task:', err)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    setUploadError('')
    if (!uploadFile) {
      setUploadError('Please choose a file first')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('file', uploadFile)
    formData.append('title', uploadTitle || uploadFile.name)

    try {
      await axios.post(`/api/resources/${id}`, formData)
      setUploadTitle('')
      setUploadFile(null)
      fetchResources()
    } catch (err) {
      setUploadError(err.response?.data?.error || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  // AI CHAT BOT
  // Load today's usage when the AI tab opens
  useEffect(() => {
    if (tab !== 'ai') return
    axios
      .get('/api/ai/usage')
      .then((res) => setAiUsage(res.data))
      .catch(() => {})
  }, [tab])

  // Keep the newest message in view
  useEffect(() => {
    aiEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages, aiLoading])

  const handleAskAI = async (e) => {
    e.preventDefault()
    if (aiLoading) return

    const text = aiInput.trim()
    if (aiMode === 'ask' && !text) return

    const modeLabel = AI_MODES.find((m) => m.id === aiMode)?.label
    const shown = aiMode === 'ask' ? text : `${modeLabel}: ${text || "this room's topics"}`
    const history = aiMessages.slice(-8).map((m) => ({ role: m.role, text: m.text }))

    setAiMessages((prev) => [...prev, { role: 'user', text: shown }])
    setAiInput('')
    setAiError('')
    setAiLoading(true)

    try {
      const res = await axios.post(`/api/ai/${id}`, { action: aiMode, message: text, history })
      setAiMessages((prev) => [...prev, { role: 'assistant', text: res.data.reply }])
      setAiUsage({ used: res.data.used, limit: res.data.limit })
    } catch (err) {
      // Remove the unanswered message and give the text back so nothing is lost
      setAiMessages((prev) => prev.slice(0, -1))
      setAiInput(text)
      setAiError(err.response?.data?.error || 'Something went wrong. Please try again.')
      if (err.response?.data?.code === 'AI_LIMIT') setAiLimitHit(true)
    } finally {
      setAiLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090B10] text-slate-400">
        Loading...
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#090B10] text-slate-100">
        <p className="font-medium">Room not found.</p>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="text-sm font-semibold text-indigo-400 hover:text-indigo-300"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  const isMember = room.members.some((member) => member._id === user?._id)
  const isOwner = room.owner?._id === user?._id

  let totalTasks = 0
  let completedTasks = 0
  if (plan) {
    plan.weeks.forEach((week) => {
      week.tasks.forEach((task) => {
        totalTasks++
        if (task.completedBy.some((uid) => uid === user?._id || uid?._id === user?._id)) {
          completedTasks++
        }
      })
    })
  }
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div
      className="min-h-screen px-6 sm:px-10 py-10 bg-[#090B10] text-slate-100"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm font-semibold mb-6 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <GlassCard className="p-6 mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-400/25">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold text-emerald-300">{room.members.length} active</span>
            </div>
            {isOwner && (
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-slate-300 border border-white/10 flex items-center gap-1 font-semibold">
                <Shield size={10} /> Owner
              </span>
            )}
          </div>

          <h1
            className="text-2xl font-bold mb-1 text-white"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            {room.name}
          </h1>
          {room.description && <p className="mb-4 text-sm text-slate-400">{room.description}</p>}

          <div className="flex flex-wrap gap-2 mb-4">
            {room.topics.map((topic) => (
              <span
                key={topic}
                className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-white/5 text-slate-300 border border-white/10"
              >
                #{topic}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-sm text-slate-400">
            <Users size={14} />
            {room.members.length} member{room.members.length !== 1 ? 's' : ''} · owned by{' '}
            {room.owner?.name}
          </div>

          {!isMember && (
            <button
              type="button"
              onClick={handleJoin}
              disabled={joining}
              className="mt-4 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-all disabled:opacity-50"
            >
              {joining ? 'Joining...' : 'Join Room'}
            </button>
          )}
        </GlassCard>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto no-scrollbar">
          {['overview', 'plan', 'resources', 'chat', 'ai'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 rounded-2xl font-semibold text-xs transition-all whitespace-nowrap flex items-center gap-1.5 ${
                tab === t
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {t === 'ai' && <Sparkles size={13} />}
              {t === 'overview'
                ? 'Members'
                : t === 'plan'
                ? 'Study Plan'
                : t === 'resources'
                ? 'Resources'
                : t === 'chat'
                ? 'Chat'
                : 'AI Copilot'}
            </button>
          ))}
        </div>

        {/* Overview / Members tab */}
       {/* Overview / Members tab */}
        {tab === 'overview' && (
          <GlassCard className="p-6">
            <h2
              className="text-base font-bold mb-4 text-white"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Members
            </h2>
            <div className="flex flex-col gap-3">
              {room.members.map((member) => {
                const displayName = member?.name || 'Member'
                const initial = displayName.trim().charAt(0).toUpperCase() || '?'

                return (
                  <div
                    key={member._id}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.02] hover:bg-white/5 transition-colors"
                  >
                    {member.picture ? (
                      <img
                        src={member.picture}
                        alt={displayName}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                        className="w-9 h-9 rounded-xl object-cover ring-2 ring-white/10 shrink-0"
                      />
                    ) : null}
                    {!member.picture && (
                      <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold flex items-center justify-center shrink-0">
                        {initial}
                      </div>
                    )}
                    <span className="text-sm font-medium text-white">{displayName}</span>
                  </div>
                )
              })}
            </div>
          </GlassCard>
        )}

        {/* Study Plan tab */}
        {tab === 'plan' && (
          <div>
            {planLoading && <p className="text-sm text-slate-400">Loading plan...</p>}

            {!planLoading && !plan && !isOwner && (
              <GlassCard className="p-10 text-center border-dashed border-white/15">
                <p className="font-semibold text-sm text-white">No study plan yet.</p>
                <p className="text-xs mt-1 text-slate-400">
                  The room owner hasn&apos;t created one.
                </p>
              </GlassCard>
            )}

            {!planLoading && !plan && isOwner && !showPlanForm && (
              <button
                type="button"
                onClick={() => setShowPlanForm(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25"
              >
                <Plus size={16} /> Create Study Plan
              </button>
            )}

            {showPlanForm && (
              <GlassCard className="p-5">
                <form onSubmit={handleCreatePlan} className="flex flex-col gap-4">
                  {weeks.map((week, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 rounded-2xl p-3 bg-white/[0.03] border border-white/10"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder={`Week ${i + 1} title`}
                          value={week.title}
                          onChange={(e) => updateWeek(i, 'title', e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl text-sm outline-none bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-indigo-500 transition-colors"
                        />
                        {weeks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeWeek(i)}
                            className="p-1.5 text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Tasks, comma separated"
                        value={week.tasksText}
                        onChange={(e) => updateWeek(i, 'tasksText', e.target.value)}
                        className="px-3 py-2 rounded-xl text-sm outline-none bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addWeek}
                    className="self-start text-xs font-bold flex items-center gap-1 text-sky-400 hover:text-sky-300"
                  >
                    <Plus size={14} /> Add another week
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md"
                    >
                      Save Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPlanForm(false)}
                      className="px-4 py-2 rounded-2xl text-xs font-bold bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </GlassCard>
            )}

            {!planLoading && plan && (
              <div className="flex flex-col gap-4">
                <GlassCard className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-sky-400" />
                    <span className="text-sm font-semibold text-white">Your progress</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-indigo-500 transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-white">{progressPercent}%</span>
                  </div>
                </GlassCard>

                {plan.weeks.map((week) => (
                  <GlassCard key={week._id} className="p-5">
                    <h3
                      className="font-bold mb-3 text-sm text-white"
                      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                      {week.title}
                    </h3>
                    <div className="flex flex-col gap-2">
                      {week.tasks.map((task) => {
                        const done = task.completedBy.some(
                          (uid) => uid === user?._id || uid?._id === user?._id
                        )
                        return (
                          <label
                            key={task._id}
                            className="flex items-center gap-3 rounded-2xl p-3 cursor-pointer bg-white/[0.03] hover:bg-white/[0.07] transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleTask(week._id, task._id)}
                              className="w-4 h-4 accent-indigo-500"
                            />
                            <span
                              className={`text-sm ${
                                done ? 'line-through text-slate-500' : 'text-slate-200'
                              }`}
                            >
                              {task.title}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Resources tab */}
        {tab === 'resources' && (
          <div className="flex flex-col gap-4">
            <GlassCard className="p-5">
              <form onSubmit={handleUpload} className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Title (optional)"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="px-3.5 py-2 rounded-xl text-sm outline-none bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-indigo-500 focus:bg-white/[0.08] transition-all"
                />
                <input
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  className="text-sm text-slate-400 file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:font-bold file:cursor-pointer file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 file:transition-colors"
                />
                {uploadError && (
                  <p className="text-xs font-medium text-rose-400">{uploadError}</p>
                )}
                <button
                  type="submit"
                  disabled={uploading}
                  className="self-start flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 disabled:opacity-50"
                >
                  <Upload size={16} />
                  {uploading ? 'Uploading...' : 'Upload File'}
                </button>
              </form>
            </GlassCard>

            {resourcesLoading && <p className="text-sm text-slate-400">Loading resources...</p>}

            {!resourcesLoading && resources.length === 0 && (
              <GlassCard className="p-10 text-center border-dashed border-white/15">
                <p className="font-semibold text-sm text-white">No resources yet.</p>
                <p className="text-xs mt-1 text-slate-400">
                  Upload notes, PDFs, or images for this room.
                </p>
              </GlassCard>
            )}

            {resources.map((resource) => {
              const Icon = getFileIcon(resource.fileType)
              return (
                <GlassCard
                  key={resource._id}
                  className="p-4 flex items-center justify-between gap-4 hover:border-white/20 transition-all"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-sky-500/15 border border-sky-400/25 text-sky-300">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate text-white">{resource.title}</p>
                      <p className="text-xs text-slate-400">
                        uploaded by {resource.uploadedBy?.name}
                      </p>
                    </div>
                  </div>
                  <a
                    href={resource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl shrink-0 bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 hover:bg-indigo-500/25 transition-colors"
                  >
                    <Download size={16} />
                  </a>
                </GlassCard>
              )
            })}
          </div>
        )}

        {/* Chat tab */}
        {tab === 'chat' && (
          <GlassCard className="flex flex-col h-[500px] overflow-hidden">
            <div className="flex-1 p-5 overflow-y-auto space-y-3">
              {messages.length === 0 && (
                <p className="text-sm text-center mt-10 text-slate-400">
                  No messages yet. Say hello!
                </p>
              )}
              {messages.map((msg) => {
                const isMe = msg.sender?._id === user?._id
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs p-3 rounded-2xl text-sm ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/20'
                          : 'bg-white/10 border border-white/10 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      {!isMe && (
                        <p className="text-xs font-bold mb-0.5 text-sky-300">
                          {msg.sender?.name}
                        </p>
                      )}
                      {msg.content}
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-white/10 bg-white/[0.02] flex gap-2"
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl text-sm outline-none bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-indigo-500 focus:bg-white/[0.08] transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-2xl text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-colors"
              >
                <Send size={16} />
              </button>
            </form>
          </GlassCard>
        )}

        {/* AI Copilot tab */}
        {tab === 'ai' && (
          <GlassCard className="flex flex-col h-[540px] overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {AI_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAiMode(m.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      aiMode === m.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {aiUsage && (
                <span className="text-xs text-slate-400 font-mono">
                  {aiUsage.used}/{aiUsage.limit} used
                </span>
              )}
            </div>

            <div className="flex-1 p-5 overflow-y-auto space-y-3">
              {aiMessages.length === 0 && (
                <p className="text-sm text-center mt-10 text-slate-400">
                  Choose a mode above or ask anything about this room&apos;s topics.
                </p>
              )}
              {aiMessages.map((msg, idx) => {
                const isUser = msg.role === 'user'
                return (
                  <div
                    key={idx}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-lg p-3.5 rounded-2xl text-sm whitespace-pre-wrap ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                )
              })}
              {aiLoading && (
                <p className="text-xs text-slate-400">Generating response...</p>
              )}
              {aiError && (
                <p className="text-xs text-rose-400">{aiError}</p>
              )}
              {aiLimitHit && (
                <button
                  type="button"
                  onClick={() => navigate('/pricing')}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 underline"
                >
                  View plans for higher AI limits
                </button>
              )}
              <div ref={aiEndRef} />
            </div>

            <form
              onSubmit={handleAskAI}
              className="p-4 border-t border-white/10 bg-white/[0.02] flex gap-2"
            >
              <input
                type="text"
                placeholder={
                  aiMode === 'ask'
                    ? 'Ask a question...'
                    : 'Optional focus topic (defaults to room topics)...'
                }
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl text-sm outline-none bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-indigo-500 focus:bg-white/[0.08] transition-colors"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="px-4 py-2.5 rounded-2xl text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-colors disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </form>
          </GlassCard>
        )}
      </div>
    </div>
  )
}

export default RoomDetails