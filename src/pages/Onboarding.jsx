import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const slides = [
  {
    emoji: '🏪',
    title: 'Welcome to Dukaan AI',
    subtitle: 'AI-powered marketing content for your business. Generate WhatsApp messages, Instagram captions, reels & posters in seconds.',
    bg: 'from-orange-500/20 to-transparent',
  },
  {
    emoji: '✍️',
    title: 'Type Your Offer',
    subtitle: 'Just type something like "Eid Sale 30% off" and our AI generates perfect marketing content in Urdu, English or Hinglish.',
    bg: 'from-yellow-500/20 to-transparent',
  },
  {
    emoji: '🚀',
    title: 'Grow Your Business',
    subtitle: 'Share ready-made content directly to WhatsApp, Instagram & Facebook. Save hours every week.',
    bg: 'from-primary/20 to-transparent',
  },
]

const Onboarding = () => {
  const [current, setCurrent] = useState(0)
  const [showAuth, setShowAuth] = useState(false)
  const [isLogin, setIsLogin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1)
    } else {
      setShowAuth(true)
    }
  }

  const handleAuth = async () => {
    if (!email || !password) {
      toast.error('Please fill all fields')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        toast.success('Welcome back!')
        navigate('/home')
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        toast.success('Account created! Welcome to Dukaan AI 🎉')
        navigate('/home')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (showAuth) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🏪</div>
            <h1 className="text-3xl font-bold gradient-text">Dukaan AI</h1>
            <p className="text-white/50 mt-2 text-sm">
              {isLogin ? 'Welcome back!' : 'Create your free account'}
            </p>
          </div>

          {/* Form */}
          <div className="card space-y-4">
            <div>
              <label className="text-white/70 text-sm mb-1 block">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-white/70 text-sm mb-1 block">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
                className="input-field"
              />
            </div>

            <button
              onClick={handleAuth}
              disabled={loading}
              className="btn-primary flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                isLogin ? '🔑 Login' : '🚀 Create Account'
              )}
            </button>
          </div>

          {/* Toggle */}
          <p className="text-center text-white/50 text-sm mt-6">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-semibold"
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>

          {/* Back */}
          <button
            onClick={() => setShowAuth(false)}
            className="w-full text-center text-white/30 text-sm mt-4"
          >
            ← Back
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-navy flex flex-col">
      {/* Slides */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-sm w-full"
          >
            {/* Emoji circle */}
            <div className={`w-32 h-32 rounded-full bg-gradient-to-b ${slides[current].bg} flex items-center justify-center mx-auto mb-8 border border-primary/20`}>
              <span className="text-6xl">{slides[current].emoji}</span>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">
              {slides[current].title}
            </h2>
            <p className="text-white/60 text-base leading-relaxed">
              {slides[current].subtitle}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom */}
      <div className="p-6 space-y-4">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-4">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current ? 'w-8 bg-primary' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        <button onClick={handleNext} className="btn-primary">
          {current < slides.length - 1 ? 'Next →' : 'Get Started 🚀'}
        </button>

        {current < slides.length - 1 && (
          <button
            onClick={() => setShowAuth(true)}
            className="w-full text-center text-white/40 text-sm py-2"
          >
            Skip
          </button>
        )}
      </div>
    </div>
  )
}

export default Onboarding 
