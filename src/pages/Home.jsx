import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import toast from 'react-hot-toast'

const contentTypes = [
  { id: 'whatsapp', emoji: '💬', label: 'WhatsApp', desc: 'Short & catchy message' },
  { id: 'instagram', emoji: '📸', label: 'Instagram', desc: 'Caption + hashtags' },
  { id: 'reel', emoji: '🎬', label: 'Reel Script', desc: 'Hook + bullets + CTA' },
  { id: 'festival', emoji: '🎉', label: 'Festival Offer', desc: 'Festive greeting + offer' },
]

const languages = [
  { id: 'english', label: 'English', flag: '🇬🇧' },
  { id: 'urdu', label: 'Urdu', flag: '🇵🇰' },
  { id: 'hinglish', label: 'Hinglish', flag: '🌏' },
]

const Home = () => {
  const navigate = useNavigate()
  const { setGeneratedContent, language, setLanguage } = useAppStore()
  const [offer, setOffer] = useState('')
  const [selectedType, setSelectedType] = useState('whatsapp')
  const [loading, setLoading] = useState(false)
  const [business, setBusiness] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    fetchUserAndBusiness()
  }, [])

  const fetchUserAndBusiness = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { data, error } = await supabase
          .from('businesses')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()
        console.log('Business:', data, 'Error:', error)
        if (data) setBusiness(data)
      }
    } catch (error) {
      console.error('Fetch error:', error)
    }
  }

  const buildSystemPrompt = (type, lang) => {
    const langInstructions = {
      english: 'Write in English only.',
      urdu: 'Write in Urdu language only using Urdu script.',
      hinglish: 'Write in Hinglish (mix of Hindi and English, Roman script).',
    }
    const prompts = {
      whatsapp: `You are a marketing expert for small businesses. Generate a WhatsApp marketing message. Rules: max 200 characters, casual tone, end with a CTA. ${langInstructions[lang]}`,
      instagram: `You are a social media expert. Generate an Instagram caption. Rules: 150 words max, trendy tone, include 5 relevant hashtags at the end. ${langInstructions[lang]}`,
      reel: `You are a video content creator. Generate a Reel script with: 1 strong hook line, 3 bullet points, 1 CTA. Keep it punchy and engaging. ${langInstructions[lang]}`,
      festival: `You are a festive marketing expert. Generate a festival offer post with: festive greeting, the offer details, and urgency message. ${langInstructions[lang]}`,
    }
    return prompts[type]
  }

  const handleGenerate = async () => {
    if (!offer.trim()) {
      toast.error('Please enter your offer first!')
      return
    }
    if (!business) {
      toast('Set up your business profile first!', { icon: '🏪' })
      navigate('/profile')
      return
    }

    console.log('Groq Key:', import.meta.env.VITE_GROQ_API_KEY)
    console.log('Business:', business)

    setLoading(true)
    try {
      const systemPrompt = buildSystemPrompt(selectedType, language)
      const userPrompt = `Business: ${business.name} (${business.type}). Offer: ${offer}. ${business.website_summary ? `About business: ${business.website_summary}` : ''}`

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          max_tokens: 500,
          temperature: 0.8,
        })
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Groq error:', errorData)
        throw new Error(errorData.error?.message || 'Generation failed')
      }

      const data = await response.json()
      const generatedText = data.choices[0].message.content

      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('marketing_content').insert({
        user_id: user.id,
        business_id: business.id,
        content_type: selectedType,
        offer_text: offer,
        generated_text: generatedText,
      })

      setGeneratedContent({
        text: generatedText,
        type: selectedType,
        offer: offer,
      })

      navigate('/content-result')
    } catch (error) {
      console.error('Full error:', error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      {/* Header */}
      <div className="bg-navyLight px-6 pt-12 pb-6 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/50 text-sm">Welcome back 👋</p>
            <h1 className="text-xl font-bold text-white">
              {business?.name || 'Dukaan AI'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/settings')}
              className="w-10 h-10 rounded-full bg-navyCard flex items-center justify-center text-lg"
            >
              ⚙️
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-lg font-bold text-white"
            >
              {business?.name?.[0]?.toUpperCase() || '?'}
            </button>
          </div>
        </div>

        {/* Free tier badge */}
        <div className="mt-4 bg-navyCard rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <div>
              <p className="text-white text-sm font-semibold">Free Plan</p>
              <p className="text-white/40 text-xs">10 generations left this month</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/settings')}
            className="bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-lg"
          >
            Upgrade
          </button>
        </div>
      </div>

      <div className="px-6 pt-6 space-y-6">
        {/* Offer Input */}
        <div>
          <label className="text-white/70 text-sm mb-2 block font-medium">
            ✍️ What's your offer?
          </label>
          <textarea
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            placeholder="e.g. Eid Sale 30% off on all items..."
            rows={3}
            className="input-field resize-none"
          />
        </div>

        {/* Content Type */}
        <div>
          <label className="text-white/70 text-sm mb-3 block font-medium">
            📱 Content Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            {contentTypes.map((type) => (
              <motion.button
                key={type.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedType(type.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedType === type.id
                    ? 'border-primary bg-primary/10'
                    : 'border-white/10 bg-navyCard'
                }`}
              >
                <div className="text-2xl mb-1">{type.emoji}</div>
                <div className="text-white text-sm font-semibold">{type.label}</div>
                <div className="text-white/40 text-xs mt-0.5">{type.desc}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="text-white/70 text-sm mb-3 block font-medium">
            🌐 Language
          </label>
          <div className="flex gap-2">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setLanguage(lang.id)}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  language === lang.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-white/10 bg-navyCard text-white/60'
                }`}
              >
                {lang.flag} {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleGenerate}
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2 py-4 text-lg"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>✨ Generate Content</>
          )}
        </motion.button>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/history')}
            className="card flex items-center gap-3 p-4"
          >
            <span className="text-2xl">📋</span>
            <div className="text-left">
              <p className="text-white text-sm font-semibold">History</p>
              <p className="text-white/40 text-xs">Past content</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/poster-generator')}
            className="card flex items-center gap-3 p-4"
          >
            <span className="text-2xl">🎨</span>
            <div className="text-left">
              <p className="text-white text-sm font-semibold">Poster</p>
              <p className="text-white/40 text-xs">AI generated</p>
            </div>
          </button>
        </div>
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

export default Home