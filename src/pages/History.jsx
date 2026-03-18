import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import toast from 'react-hot-toast'

const filters = ['All', 'WhatsApp', 'Instagram', 'Reel', 'Festival']

const typeConfig = {
  whatsapp: { emoji: '💬', label: 'WhatsApp', color: 'text-green-400 bg-green-400/10 border-green-400/20' },
  instagram: { emoji: '📸', label: 'Instagram', color: 'text-pink-400 bg-pink-400/10 border-pink-400/20' },
  reel: { emoji: '🎬', label: 'Reel', color: 'text-purple-400 bg-purple-400/10 border-purple-400/20' },
  festival: { emoji: '🎉', label: 'Festival', color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
}

const History = () => {
  const navigate = useNavigate()
  const { setGeneratedContent } = useAppStore()
  const [content, setContent] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data, error } = await supabase
        .from('marketing_content')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setContent(data || [])
    } catch (error) {
      toast.error('Could not load history')
    } finally {
      setLoading(false)
    }
  }

  const handleFavorite = async (item) => {
    try {
      await supabase
        .from('marketing_content')
        .update({ is_favorited: !item.is_favorited })
        .eq('id', item.id)
      setContent(prev =>
        prev.map(c => c.id === item.id ? { ...c, is_favorited: !c.is_favorited } : c)
      )
      toast.success(item.is_favorited ? 'Removed from favorites' : '⭐ Added to favorites')
    } catch {
      toast.error('Could not update favorite')
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied! 📋')
  }

  const handleReuse = (item) => {
    setGeneratedContent({
      text: item.generated_text,
      type: item.content_type,
      offer: item.offer_text,
    })
    navigate('/content-result')
  }

  const handleDelete = async (id) => {
    try {
      await supabase.from('marketing_content').delete().eq('id', id)
      setContent(prev => prev.filter(c => c.id !== id))
      toast.success('Deleted!')
    } catch {
      toast.error('Could not delete')
    }
  }

  const filtered = filter === 'All'
    ? content
    : content.filter(c => c.content_type === filter.toLowerCase())

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      {/* Header */}
      <div className="bg-navyLight px-6 pt-12 pb-6 border-b border-white/5">
        <h1 className="text-xl font-bold text-white">Content History</h1>
        <p className="text-white/40 text-sm mt-1">{content.length} pieces generated</p>
      </div>

      {/* Filters */}
      <div className="px-6 pt-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap border transition-all ${
              filter === f
                ? 'bg-primary border-primary text-white'
                : 'border-white/10 text-white/50 bg-navyCard'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="px-6 pt-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-white/50 text-base">No content yet</p>
            <p className="text-white/30 text-sm mt-1">Generate your first content from Home</p>
            <button
              onClick={() => navigate('/home')}
              className="btn-primary mt-6 w-auto px-8"
            >
              ✨ Generate Now
            </button>
          </div>
        ) : (
          filtered.map((item) => {
            const config = typeConfig[item.content_type] || typeConfig.whatsapp
            const isExpanded = expandedId === item.id

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card border-white/10 space-y-3"
              >
                {/* Top row */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full border ${config.color}`}>
                    {config.emoji} {config.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleFavorite(item)} className="text-lg">
                      {item.is_favorited ? '⭐' : '☆'}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-white/20 text-sm hover:text-red-400"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Offer tag */}
                <p className="text-white/40 text-xs">🏷️ {item.offer_text}</p>

                {/* Content preview */}
                <p className={`text-white/80 text-sm leading-relaxed ${!isExpanded ? 'line-clamp-2' : ''}`}>
                  {item.generated_text}
                </p>

                {item.generated_text?.length > 100 && (
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="text-primary text-xs"
                  >
                    {isExpanded ? 'Show less ↑' : 'Show more ↓'}
                  </button>
                )}

                {/* Date */}
                <p className="text-white/20 text-xs">{formatDate(item.created_at)}</p>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => handleCopy(item.generated_text)}
                    className="flex-1 py-2 rounded-xl bg-navyCard border border-white/10 text-white/60 text-xs"
                  >
                    📋 Copy
                  </button>
                  <button
                    onClick={() => handleReuse(item)}
                    className="flex-1 py-2 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs"
                  >
                    ♻️ Reuse
                  </button>
                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ text: item.generated_text })
                      } else {
                        handleCopy(item.generated_text)
                      }
                    }}
                    className="flex-1 py-2 rounded-xl bg-navyCard border border-white/10 text-white/60 text-xs"
                  >
                    📤 Share
                  </button>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-navyLight border-t border-white/5 px-6 py-3">
        <div className="flex justify-around">
          {[
            { icon: '🏠', label: 'Home', path: '/home' },
            { icon: '📋', label: 'History', path: '/history' },
            { icon: '🎨', label: 'Poster', path: '/poster-generator' },
            { icon: '🏪', label: 'Profile', path: '/profile' },
            { icon: '⚙️', label: 'Settings', path: '/settings' },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-white/40 text-xs">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default History