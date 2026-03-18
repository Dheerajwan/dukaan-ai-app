import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppStore } from '../store/useAppStore'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const typeConfig = {
  whatsapp: { emoji: '💬', label: 'WhatsApp Message', color: 'text-green-400' },
  instagram: { emoji: '📸', label: 'Instagram Caption', color: 'text-pink-400' },
  reel: { emoji: '🎬', label: 'Reel Script', color: 'text-purple-400' },
  festival: { emoji: '🎉', label: 'Festival Offer', color: 'text-yellow-400' },
}

const ContentResult = () => {
  const navigate = useNavigate()
  const { generatedContent, clearContent } = useAppStore()
  const [favorited, setFavorited] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  if (!generatedContent) {
    navigate('/home')
    return null
  }

  const config = typeConfig[generatedContent.type] || typeConfig.whatsapp

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent.text)
    toast.success('Copied to clipboard! 📋')
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        text: generatedContent.text,
      })
    } else {
      handleCopy()
    }
  }

  const handleWhatsApp = () => {
    const text = encodeURIComponent(generatedContent.text)
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const handleFavorite = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase
        .from('marketing_content')
        .update({ is_favorited: !favorited })
        .eq('user_id', user.id)
        .eq('generated_text', generatedContent.text)
      setFavorited(!favorited)
      toast.success(favorited ? 'Removed from favorites' : 'Added to favorites ⭐')
    } catch (error) {
      toast.error('Could not update favorite')
    }
  }

  const handleGeneratePoster = () => {
    navigate('/poster-generator')
  }

  const handleNewContent = () => {
    clearContent()
    navigate('/home')
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      {/* Header */}
      <div className="bg-navyLight px-6 pt-12 pb-6 border-b border-white/5 flex items-center gap-4">
        <button
          onClick={() => navigate('/home')}
          className="w-10 h-10 rounded-full bg-navyCard flex items-center justify-center text-white"
        >
          ←
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Generated Content</h1>
          <p className={`text-sm ${config.color}`}>
            {config.emoji} {config.label}
          </p>
        </div>
        <button
          onClick={handleFavorite}
          className="ml-auto text-2xl"
        >
          {favorited ? '⭐' : '☆'}
        </button>
      </div>

      <div className="px-6 pt-6 space-y-4">
        {/* Offer Tag */}
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 border border-primary/30 text-primary text-xs px-3 py-1 rounded-full">
            🏷️ {generatedContent.offer}
          </span>
        </div>

        {/* Generated Content Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card border-white/10"
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`text-sm font-semibold ${config.color}`}>
              {config.emoji} {config.label}
            </span>
            <button
              onClick={handleCopy}
              className="text-xs text-white/40 bg-navyCard px-3 py-1 rounded-lg"
            >
              📋 Copy
            </button>
          </div>
          <p className="text-white leading-relaxed whitespace-pre-wrap text-sm">
            {generatedContent.text}
          </p>
        </motion.div>

        {/* Character Count */}
        <p className="text-white/30 text-xs text-right">
          {generatedContent.text?.length} characters
        </p>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleWhatsApp}
            className="flex items-center justify-center gap-2 bg-green-600/20 border border-green-600/30 text-green-400 py-3 rounded-xl font-medium text-sm"
          >
            💬 Send on WhatsApp
          </button>
          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-2 bg-blue-600/20 border border-blue-600/30 text-blue-400 py-3 rounded-xl font-medium text-sm"
          >
            📤 Share
          </button>
        </div>

        {/* Generate Poster CTA */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleGeneratePoster}
          className="w-full bg-gradient-to-r from-primary to-yellow-500 text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2"
        >
          🎨 Generate AI Poster for This Offer
        </motion.button>

        {/* Regenerate */}
        <button
          onClick={handleNewContent}
          className="btn-secondary flex items-center justify-center gap-2 py-3"
        >
          ✨ Generate New Content
        </button>

        {/* Tips */}
        <div className="card border-yellow-500/20 bg-yellow-500/5">
          <p className="text-yellow-400 text-xs font-semibold mb-2">💡 Pro Tips</p>
          {generatedContent.type === 'whatsapp' && (
            <p className="text-white/50 text-xs leading-relaxed">
              Send this message to your customer groups on WhatsApp. Best time to send: 10am-12pm or 6pm-9pm.
            </p>
          )}
          {generatedContent.type === 'instagram' && (
            <p className="text-white/50 text-xs leading-relaxed">
              Post on Instagram between 6pm-9pm for maximum engagement. Use all 5 hashtags!
            </p>
          )}
          {generatedContent.type === 'reel' && (
            <p className="text-white/50 text-xs leading-relaxed">
              Record your reel in vertical format (9:16). Keep it under 30 seconds for best reach.
            </p>
          )}
          {generatedContent.type === 'festival' && (
            <p className="text-white/50 text-xs leading-relaxed">
              Post this 2-3 days before the festival for maximum sales impact!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default ContentResult