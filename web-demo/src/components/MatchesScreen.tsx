'use client'

import { motion } from 'framer-motion'
import { HeartIcon, ChatBubbleLeftIcon, SparklesIcon } from '@heroicons/react/24/solid'

export default function MatchesScreen({ matches }: { matches: any[] }) {
  if (matches.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <HeartIcon className="w-12 h-12 text-pink-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">No Matches Yet</h2>
          <p className="text-gray-600 mb-6 max-w-xs mx-auto">
            Keep exploring and liking profiles to find your perfect matches! 💕
          </p>
          <button className="bg-pink-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-pink-600 transition-colors">
            Start Exploring
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="h-full">
      {/* Header */}
      <div className="p-6 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Matches</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <SparklesIcon className="w-4 h-4 text-pink-500" />
          <span>{matches.length} new matches</span>
        </div>
      </div>

      {/* Recent Matches */}
      <div className="px-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-2">
          <SparklesIcon className="w-5 h-5 text-pink-500" />
          <span>Recent Matches</span>
        </h2>
        
        <div className="flex space-x-4 overflow-x-auto pb-2">
          {matches.slice(0, 5).map((match, index) => (
            <motion.div
              key={match.peer.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0"
            >
              <div className="relative">
                <img
                  src={match.peer.image}
                  alt={match.peer.name}
                  className="w-20 h-24 rounded-2xl object-cover shadow-md"
                />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <p className="text-xs font-medium text-center mt-2 text-gray-700 w-20 truncate">
                {match.peer.name}
              </p>
              <p className="text-xs text-center text-gray-500 w-20 truncate">
                {match.peer.city}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* All Matches */}
      <div className="px-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">All Matches</h2>
        
        <div className="space-y-3">
          {matches.map((match, index) => (
            <motion.div
              key={match.peer.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <img
                    src={match.peer.image}
                    alt={match.peer.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  {match.peer.online && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{match.peer.name}</h3>
                    {match.peer.online && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                        Online
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{match.peer.city}</p>
                  <div className="flex items-center space-x-1 text-xs text-pink-500">
                    <ChatBubbleLeftIcon className="w-3 h-3" />
                    <span>Tap to start chatting</span>
                  </div>
                </div>
                
                <div className="text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}