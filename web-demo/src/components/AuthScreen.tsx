'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { HeartIcon, EnvelopeIcon, PhoneIcon } from '@heroicons/react/24/solid'

interface AuthScreenProps {
  onAuth: () => void
}

export default function AuthScreen({ onAuth }: AuthScreenProps) {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [showOTP, setShowOTP] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSendOTP = async () => {
    if (!email) return
    
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsLoading(false)
    setShowOTP(true)
  }

  const handleVerifyOTP = async () => {
    if (!otp) return
    
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    onAuth()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-400 via-rose-400 to-red-400 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo Section */}
        <div className="text-center mb-12">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mb-6"
          >
            <HeartIcon className="w-20 h-20 text-white mx-auto" />
          </motion.div>
          <h1 className="text-4xl font-bold text-white mb-2">SwiftHook</h1>
          <p className="text-white/90 text-lg">Find your spark ✨</p>
        </div>

        {/* Auth Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 space-y-6"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-white/90 text-sm font-medium mb-2">
                Email
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-3 w-5 h-5 text-white/60" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/20 border border-white/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/90 text-sm font-medium mb-2">
                Phone (optional)
              </label>
              <div className="relative">
                <PhoneIcon className="absolute left-3 top-3 w-5 h-5 text-white/60" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white/20 border border-white/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            {showOTP && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2"
              >
                <label className="block text-white/90 text-sm font-medium">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent text-center text-lg font-mono"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                />
              </motion.div>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={showOTP ? handleVerifyOTP : handleSendOTP}
            disabled={isLoading || (!showOTP && !email) || (showOTP && !otp)}
            className="w-full bg-white text-pink-500 font-semibold py-4 rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-pink-500"></div>
                <span>Loading...</span>
              </div>
            ) : showOTP ? (
              'Verify Code'
            ) : (
              'Send Verification Code'
            )}
          </motion.button>

          <p className="text-white/70 text-xs text-center leading-relaxed">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>

        {/* Demo Skip Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={onAuth}
          className="w-full mt-4 text-white/80 text-sm underline hover:text-white transition-colors"
        >
          Skip Demo (Web Version)
        </motion.button>
      </motion.div>
    </div>
  )
}