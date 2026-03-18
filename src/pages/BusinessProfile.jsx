import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const businessTypes = [
  '🛍️ Retail Shop', '🍽️ Restaurant', '👗 Boutique/Fashion',
  '💇 Salon/Beauty', '📱 Electronics', '🏥 Medical/Pharmacy',
  '🎓 Education', '🏗️ Construction', '🚗 Automotive',
  '💻 IT/Tech', '🌿 Organic/Food', '📦 Other'
]

const BusinessProfile = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [summarizing, setSummarizing] = useState(false)
  const [business, setBusiness] = useState({
    name: '', type: '', phone: '', email: '', website_url: '', website_summary: ''
  })

  useEffect(() => {
    fetchBusiness()
  }, [])

  const fetchBusiness = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
      console.log('Fetched business:', data, error)
      if (data) setBusiness(data)
    } catch (error) {
      console.error('Fetch error:', error)
    }
  }

  const summarizeWebsite = async () => {
    if (!business.website_url) {
      toast.error('Please enter your website URL first')
      return
    }
    setSummarizing(true)
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'You are a business analyst. Given a website URL, write a 2-3 sentence summary of what the business does, their products/services, and target customers. Be concise and factual.'
            },
            {
              role: 'user',
              content: `Summarize this business website: ${business.website_url}`
            }
          ],
          max_tokens: 150,
        })
      })
      const data = await response.json()
      const summary = data.choices[0].message.content
      setBusiness(prev => ({ ...prev, website_summary: summary }))
      toast.success('Website summarized! ✅')
    } catch (error) {
      toast.error('Could not summarize website')
    } finally {
      setSummarizing(false)
    }
  }

  const handleSave = async () => {
    if (!business.name || !business.type) {
      toast.error('Business name and type are required')
      return
    }
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      const { data: existing } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (existing) {
        const { error } = await supabase
          .from('businesses')
          .update({
            name: business.name,
            type: business.type,
            phone: business.phone,
            email: business.email,
            website_url: business.website_url,
            website_summary: business.website_summary,
          })
          .eq('user_id', user.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('businesses')
          .insert({
            name: business.name,
            type: business.type,
            phone: business.phone,
            email: business.email,
            website_url: business.website_url,
            website_summary: business.website_summary,
            user_id: user.id,
          })
        if (error) throw error
      }

      toast.success('Business profile saved! 🎉')
      navigate('/home')
    } catch (error) {
      toast.error('Failed to save: ' + error.message)
      console.error(error)
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-xl font-bold text-white">Business Profile</h1>
          <p className="text-white/40 text-sm">Tell us about your business</p>
        </div>
      </div>

      <div className="px-6 pt-6 space-y-5">
        {/* Business Name */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">🏪 Business Name *</label>
          <input
            type="text"
            placeholder="e.g. Ahmed's Boutique"
            value={business.name}
            onChange={(e) => setBusiness({ ...business, name: e.target.value })}
            className="input-field"
          />
        </div>

        {/* Business Type */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">🏷️ Business Type *</label>
          <div className="grid grid-cols-3 gap-2">
            {businessTypes.map((type) => (
              <button
                key={type}
                onClick={() => setBusiness({ ...business, type })}
                className={`p-2 rounded-xl border text-xs text-center transition-all ${
                  business.type === type
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-white/10 bg-navyCard text-white/60'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">📞 Phone Number</label>
          <input
            type="tel"
            placeholder="+92 300 1234567"
            value={business.phone}
            onChange={(e) => setBusiness({ ...business, phone: e.target.value })}
            className="input-field"
          />
        </div>

        {/* Email */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">📧 Business Email</label>
          <input
            type="email"
            placeholder="business@example.com"
            value={business.email}
            onChange={(e) => setBusiness({ ...business, email: e.target.value })}
            className="input-field"
          />
        </div>

        {/* Website */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">🌐 Website URL</label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://yourbusiness.com"
              value={business.website_url}
              onChange={(e) => setBusiness({ ...business, website_url: e.target.value })}
              className="input-field"
            />
            <button
              onClick={summarizeWebsite}
              disabled={summarizing}
              className="bg-navyCard border border-white/10 text-white px-3 rounded-xl text-sm whitespace-nowrap"
            >
              {summarizing ? '⏳' : '🤖 AI'}
            </button>
          </div>
        </div>

        {/* Website Summary */}
        {business.website_summary && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-primary/30"
          >
            <p className="text-white/50 text-xs mb-1">🤖 AI Summary</p>
            <p className="text-white/80 text-sm leading-relaxed">
              {business.website_summary}
            </p>
          </motion.div>
        )}

        {/* Save Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2 py-4"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            '💾 Save Business Profile'
          )}
        </motion.button>

        {/* Logout */}
        <button
          onClick={async () => {
            await supabase.auth.signOut()
            navigate('/onboarding')
          }}
          className="w-full text-center text-red-400 text-sm py-3"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  )
}

export default BusinessProfile