import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import toast from 'react-hot-toast'

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 'Rs 0',
    period: 'forever',
    color: 'border-white/20',
    features: [
      '10 text generations/month',
      '2 poster generations/month',
      'All languages',
      'Basic history (7 days)',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 'Rs 799',
    period: 'per month',
    color: 'border-primary',
    popular: true,
    features: [
      'Unlimited text generations',
      '10 poster generations/month',
      'All languages',
      'Full history forever',
      'No ads',
      'Priority support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'Rs 2,999',
    period: 'per month',
    color: 'border-gold',
    features: [
      'Everything in Pro',
      'Unlimited posters',
      'Multiple businesses',
      'WhatsApp API integration',
      'Dedicated support',
    ],
  },
]

const languages = [
  { id: 'english', label: 'English', flag: '🇬🇧' },
  { id: 'urdu', label: 'Urdu', flag: '🇵🇰' },
  { id: 'hinglish', label: 'Hinglish', flag: '🌏' },
]

const Settings = () => {
  const navigate = useNavigate()
  const { language, setLanguage } = useAppStore()
  const [currentPlan] = useState('free')
  const [showPlans, setShowPlans] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('Logged out!')
    navigate('/onboarding')
  }

  const handleUpgrade = (plan) => {
    if (plan.id === 'free') return
    toast('Payment integration coming soon! Contact us on WhatsApp.', { icon: '💳', duration: 4000 })
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      {/* Header */}
      <div className="bg-navyLight px-6 pt-12 pb-6 border-b border-white/5">
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Manage your account</p>
      </div>

      <div className="px-6 pt-6 space-y-6">

        {/* Current Plan */}
        <div className="card border-primary/30 bg-primary/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/50 text-xs mb-1">Current Plan</p>
              <p className="text-white font-bold text-lg">⚡ Free Plan</p>
              <p className="text-white/40 text-xs mt-1">10 generations left this month</p>
            </div>
            <button
              onClick={() => setShowPlans(!showPlans)}
              className="bg-primary text-white text-sm font-bold px-4 py-2 rounded-xl"
            >
              Upgrade
            </button>
          </div>

          {/* Usage bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/40 mb-1">
              <span>Monthly Usage</span>
              <span>0/10</span>
            </div>
            <div className="h-2 bg-navyCard rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full w-0" />
            </div>
          </div>
        </div>

        {/* Plans */}
        {showPlans && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <h2 className="text-white font-semibold">Choose a Plan</h2>
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`card border-2 ${plan.color} ${plan.popular ? 'bg-primary/5' : ''}`}
              >
                {plan.popular && (
                  <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full mb-3 inline-block">
                    ⭐ Most Popular
                  </span>
                )}
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-white font-bold text-lg">{plan.name}</p>
                    <p className="text-white/40 text-xs">{plan.period}</p>
                  </div>
                  <p className="text-primary font-bold text-xl">{plan.price}</p>
                </div>

                <div className="space-y-1.5 mb-4">
                  {plan.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-green-400 text-xs">✓</span>
                      <span className="text-white/60 text-xs">{f}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleUpgrade(plan)}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm ${
                    plan.id === 'free'
                      ? 'bg-navyCard text-white/40 cursor-default'
                      : plan.id === currentPlan
                      ? 'bg-navyCard text-white/40 cursor-default'
                      : 'bg-primary text-white'
                  }`}
                >
                  {plan.id === 'free' ? 'Current Plan' :
                   plan.id === currentPlan ? 'Current Plan' : `Upgrade to ${plan.name}`}
                </button>
              </div>
            ))}
          </motion.div>
        )}

        {/* Language */}
        <div className="card border-white/10">
          <p className="text-white font-semibold mb-3">🌐 Default Language</p>
          <div className="flex gap-2">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => {
                  setLanguage(lang.id)
                  toast.success(`Language set to ${lang.label}`)
                }}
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

        {/* Account */}
        <div className="card border-white/10 space-y-3">
          <p className="text-white font-semibold">👤 Account</p>

          <button
            onClick={() => navigate('/profile')}
            className="w-full flex items-center justify-between py-3 border-b border-white/5"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🏪</span>
              <span className="text-white/70 text-sm">Business Profile</span>
            </div>
            <span className="text-white/30">→</span>
          </button>

          <button
            onClick={() => toast('Coming soon!', { icon: '🔔' })}
            className="w-full flex items-center justify-between py-3 border-b border-white/5"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🔔</span>
              <span className="text-white/70 text-sm">Notifications</span>
            </div>
            <span className="text-white/30">→</span>
          </button>

          <button
            onClick={() => toast('Coming soon!', { icon: '🔒' })}
            className="w-full flex items-center justify-between py-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🔒</span>
              <span className="text-white/70 text-sm">Change Password</span>
            </div>
            <span className="text-white/30">→</span>
          </button>
        </div>

        {/* Support */}
        <div className="card border-white/10 space-y-3">
          <p className="text-white font-semibold">🆘 Support</p>

          <button
            onClick={() => window.open('https://wa.me/923001234567', '_blank')}
            className="w-full flex items-center justify-between py-3 border-b border-white/5"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">💬</span>
              <span className="text-white/70 text-sm">WhatsApp Support</span>
            </div>
            <span className="text-white/30">→</span>
          </button>

          <button
            onClick={() => toast('Coming soon!', { icon: '📧' })}
            className="w-full flex items-center justify-between py-3 border-b border-white/5"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">📧</span>
              <span className="text-white/70 text-sm">Email Support</span>
            </div>
            <span className="text-white/30">→</span>
          </button>

          <button
            onClick={() => toast('Coming soon!', { icon: '📖' })}
            className="w-full flex items-center justify-between py-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">📖</span>
              <span className="text-white/70 text-sm">How to Use Guide</span>
            </div>
            <span className="text-white/30">→</span>
          </button>
        </div>

        {/* App Info */}
        <div className="card border-white/10">
          <p className="text-white font-semibold mb-3">ℹ️ App Info</p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-white/40 text-sm">Version</span>
              <span className="text-white/60 text-sm">1.0.0 Beta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40 text-sm">Built with</span>
              <span className="text-white/60 text-sm">React + Supabase + AI</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40 text-sm">Target Market</span>
              <span className="text-white/60 text-sm">🇵🇰 Pakistan First</span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 font-semibold"
        >
          🚪 Logout
        </button>

        <div className="text-center pb-4">
          <p className="text-white/20 text-xs">Made with ❤️ for Pakistani Businesses</p>
          <p className="text-white/10 text-xs mt-1">Dukaan AI © 2026</p>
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

export default Settings