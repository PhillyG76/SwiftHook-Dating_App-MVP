'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HeartIcon, ChatBubbleLeftRightIcon, UserIcon, SparklesIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import SwipeableCard from '../components/SwipeableCard'
import AuthScreen from '../components/AuthScreen'
import MatchesScreen from '../components/MatchesScreen'
import ProfileScreen from '../components/ProfileScreen'

const mockProfiles = [
  {
    id: 1,
    name: 'Emma',
    age: 25,
    city: 'New York',
    distance: 2,
    image: 'https://images.unsplash.com/photo-1494790108755-2616b332d60f?w=400&h=500&fit=crop&crop=face',
    online: true,
    bio: 'Love hiking and coffee ☕️'
  },
  {
    id: 2,
    name: 'Sophie',
    age: 28,
    city: 'Los Angeles',
    distance: 5,
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=500&fit=crop&crop=face',
    online: false,
    bio: 'Artist and dog lover 🎨🐕'
  },
  {
    id: 3,
    name: 'Maya',
    age: 26,
    city: 'Chicago',
    distance: 3,
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=500&fit=crop&crop=face',
    online: true,
    bio: 'Foodie and travel enthusiast ✈️'
  }
]

export default function Home() {
  const [currentView, setCurrentView] = useState('splash')
  const [currentTab, setCurrentTab] = useState(0)
  const [profiles, setProfiles] = useState(mockProfiles)
  const [matches, setMatches] = useState<any[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Show splash screen for 3 seconds
    const timer = setTimeout(() => {
      setCurrentView('auth')
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  const handleSwipe = (id: number, direction: 'left' | 'right') => {
    if (direction === 'right') {
      const profile = profiles.find(p => p.id === id)
      if (profile && Math.random() > 0.5) { // 50% match chance
        setMatches(prev => [...prev, { peer: profile, matchedAt: new Date() }])
      }
    }
    setProfiles(prev => prev.filter(p => p.id !== id))
  }

  const handleAuth = () => {
    setIsAuthenticated(true)
    setCurrentView('main')
  }

  if (currentView === 'splash') {
    return <SplashScreen />
  }

  if (currentView === 'auth') {
    return <AuthScreen onAuth={handleAuth} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative">
        {/* Main Content */}
        <div className="h-full pb-20">
          <AnimatePresence mode="wait">
            {currentTab === 0 && (
              <motion.div
                key="explore"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="h-full"
              >
                <ExploreScreen profiles={profiles} onSwipe={handleSwipe} />
              </motion.div>
            )}
            {currentTab === 1 && (
              <motion.div
                key="matches"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="h-full"
              >
                <MatchesScreen matches={matches} />
              </motion.div>
            )}
            {currentTab === 2 && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="h-full"
              >
                <ProfileScreen />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Tab Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
          <div className="flex justify-around items-center">
            {[
              { icon: HeartIcon, label: 'Discover', index: 0 },
              { icon: ChatBubbleLeftRightIcon, label: 'Matches', index: 1 },
              { icon: UserIcon, label: 'Profile', index: 2 }
            ].map(({ icon: Icon, label, index }) => (
              <button
                key={index}
                onClick={() => setCurrentTab(index)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-200 ${
                  currentTab === index
                    ? 'text-pink-500 bg-pink-50 scale-110'
                    : 'text-gray-500 hover:text-pink-400'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
            <Link
              href="/options-game/"
              className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-200 text-gray-500 hover:text-indigo-500"
            >
              <span className="text-xl leading-none">📈</span>
              <span className="text-xs font-medium">Trade</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gradient-to-br from-pink-400 via-rose-400 to-red-400 flex items-center justify-center"
    >
      <div className="text-center text-white">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mb-8"
        >
          <HeartIcon className="w-24 h-24 mx-auto mb-4" />
        </motion.div>
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-4xl font-bold mb-2"
        >
          SwiftHook
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-lg opacity-90"
        >
          Find your spark ✨
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-8"
        >
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
          <p className="mt-4 text-sm opacity-75">Loading your connections...</p>
        </motion.div>
      </div>
    </motion.div>
  )
}

function ExploreScreen({ profiles, onSwipe }: { profiles: any[], onSwipe: (id: number, direction: 'left' | 'right') => void }) {
  return (
    <div className="h-full p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <SparklesIcon className="w-4 h-4 text-pink-500" />
          <span>{profiles.length} people nearby</span>
        </div>
      </div>

      <div className="relative h-[500px]">
        {profiles.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No more profiles to show!</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 bg-pink-500 text-white px-6 py-2 rounded-full hover:bg-pink-600 transition-colors"
              >
                Reload
              </button>
            </div>
          </div>
        ) : (
          <div className="relative">
            {profiles.map((profile, index) => (
              <SwipeableCard
                key={profile.id}
                profile={profile}
                index={index}
                total={profiles.length}
                onSwipe={(direction) => onSwipe(profile.id, direction)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}