 
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import toast from 'react-hot-toast'

const PosterGenerator = () => {
  const navigate = useNavigate()
  const { generatedContent } = useAppStore()
  const [offer, setOffer] = useState(generatedContent?.offer || '')
  const [posterImage, setPosterImage] = useState(null)
  const [enhancedPrompt, setEnhancedPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState('idle')

  const enhancePrompt = async (offerText, businessName) => {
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
            content: `You are a visual art director specializing in marketing posters for South Asian businesses.
Convert a simple offer into a vivid, detailed image generation prompt.
Rules:
- Describe a beautiful marketing poster scene
- Use warm Pakistani/South Asian color palette: saffron orange, gold, deep red, emerald green
- Include decorative elements: geometric patterns, floral motifs, lanterns, stars
- NO text, words, letters or numbers in the image
- Make it festive, vibrant and professional
- Keep prompt under 100 words
- Return ONLY the image prompt, nothing else`
          },
          {
            role: 'user',
            content: `Create an image prompt for this offer: ${offerText} for business: ${businessName}`
          }
        ],
        max_tokens: 150,
        temperature: 0.9,
      })
    })
    const data = await response.json()
    return data.choices[0].message.content
  }

  const handleGenerate = async () => {
    if (!offer.trim()) {
      toast.error('Please enter your offer!')
      return
    }

    setLoading(true)
    try {
      // Step 1: Get business info
      const { data: { user } } = await supabase.auth.getUser()
      const { data: business } = await supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      // Step 2: Enhance prompt with Groq
      setStep('enhancing')
      toast('🤖 Enhancing your prompt...', { duration: 2000 })
      const enhanced = await enhancePrompt(offer, business?.name || 'Business')
      setEnhancedPrompt(enhanced)
      console.log('Enhanced prompt:', enhanced)

      // Step 3: Generate image with Gemini 2.5 Flash Image
      setStep('generating')
      toast('🎨 Generating your poster...', { duration: 4000 })

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Generate a vibrant marketing poster image for a South Asian business. ${enhanced}. Style: festive, colorful, professional. Important: absolutely no text, words, or letters anywhere in the image.`
              }]
            }],
            generationConfig: {
              responseModalities: ['TEXT', 'IMAGE'],
            }
          })
        }
      )

      if (!geminiResponse.ok) {
        const err = await geminiResponse.json()
        console.error('Gemini error:', err)
        throw new Error(err.error?.message || 'Image generation failed')
      }

      const geminiData = await geminiResponse.json()
      console.log('Gemini response preview:', JSON.stringify(geminiData).substring(0, 300))

      const parts = geminiData.candidates?.[0]?.content?.parts
      const imagePart = parts?.find(p => p.inlineData)

      if (!imagePart?.inlineData?.data) {
        console.error('Full response:', JSON.stringify(geminiData))
        throw new Error('No image returned from Gemini')
      }

      const imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`
      setPosterImage(imageUrl)

      // Step 4: Save to database
      await supabase.from('generated_posters').insert({
        user_id: user.id,
        business_id: business?.id,
        offer_text: offer,
        enhanced_prompt: enhanced,
        image_url: 'base64_stored_locally',
      })

      setStep('done')
      toast.success('Poster generated! 🎨')
    } catch (error) {
      console.error('Poster error:', error)
      toast.error(`Failed: ${error.message}`)
      setStep('idle')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!posterImage) return
    const link = document.createElement('a')
    link.href = posterImage
    link.download = `dukaan-ai-poster-${Date.now()}.png`
    link.click()
    toast.success('Poster downloaded! 📥')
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
          <h1 className="text-xl font-bold text-white">AI Poster Generator</h1>
          <p className="text-white/40 text-sm">Create stunning marketing posters</p>
        </div>
      </div>

      <div className="px-6 pt-6 space-y-5">
        {/* Offer Input */}
        <div>
          <label className="text-white/70 text-sm mb-1.5 block">✍️ Your Offer</label>
          <textarea
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            placeholder="e.g. Eid Sale 50% off on all clothes..."
            rows={3}
            className="input-field resize-none"
          />
        </div>

        {/* Enhanced Prompt Preview */}
        {enhancedPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-primary/20"
          >
            <p className="text-white/40 text-xs mb-1">🤖 AI Visual Prompt</p>
            <p className="text-white/70 text-xs leading-relaxed">{enhancedPrompt}</p>
          </motion.div>
        )}

        {/* Loading Steps */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card border-primary/20 space-y-3"
          >
            <div className={`flex items-center gap-3 ${
              step === 'enhancing' ? 'text-primary' :
              step === 'generating' || step === 'done' ? 'text-green-400' : 'text-white/30'
            }`}>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs ${
                step === 'enhancing' ? 'border-primary animate-spin border-t-transparent' :
                step === 'generating' || step === 'done' ? 'border-green-400 bg-green-400/20' :
                'border-white/20'
              }`}>
                {(step === 'generating' || step === 'done') ? '✓' : ''}
              </div>
              <span className="text-sm">Enhancing your prompt with AI</span>
            </div>
            <div className={`flex items-center gap-3 ${
              step === 'generating' ? 'text-primary' :
              step === 'done' ? 'text-green-400' : 'text-white/30'
            }`}>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs ${
                step === 'generating' ? 'border-primary animate-spin border-t-transparent' :
                step === 'done' ? 'border-green-400 bg-green-400/20' :
                'border-white/20'
              }`}>
                {step === 'done' ? '✓' : ''}
              </div>
              <span className="text-sm">Generating poster image</span>
            </div>
          </motion.div>
        )}

        {/* Generate Button */}
        {!posterImage && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 py-4 text-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {step === 'enhancing' ? 'Enhancing prompt...' :
                 step === 'generating' ? 'Generating poster...' : 'Please wait...'}
              </>
            ) : (
              '🎨 Generate AI Poster'
            )}
          </motion.button>
        )}

        {/* Generated Poster */}
        {posterImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="card p-2 border-primary/30">
              <img
                src={posterImage}
                alt="Generated poster"
                className="w-full rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 bg-green-600/20 border border-green-600/30 text-green-400 py-3 rounded-xl font-medium text-sm"
              >
                📥 Download
              </button>
              <button
                onClick={() => toast('Save the image first then share!', { icon: '💡' })}
                className="flex items-center justify-center gap-2 bg-blue-600/20 border border-blue-600/30 text-blue-400 py-3 rounded-xl font-medium text-sm"
              >
                📤 Share
              </button>
            </div>

            <button
              onClick={() => {
                setPosterImage(null)
                setEnhancedPrompt('')
                setStep('idle')
              }}
              className="btn-secondary py-3"
            >
              🔄 Generate Another
            </button>
          </motion.div>
        )}

        {/* Free tier notice */}
        {!posterImage && !loading && (
          <div className="card border-yellow-500/20 bg-yellow-500/5">
            <p className="text-yellow-400 text-xs font-semibold mb-1">⚡ Free Plan</p>
            <p className="text-white/50 text-xs leading-relaxed">
              You have 2 free poster generations per month. Upgrade to Pro for unlimited posters.
            </p>
          </div>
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

export default PosterGenerator