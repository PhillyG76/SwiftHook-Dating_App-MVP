'use client'

import { motion } from 'framer-motion'
import { 
  UserIcon, 
  Cog6ToothIcon, 
  HeartIcon, 
  StarIcon,
  CameraIcon,
  MapPinIcon,
  BellIcon,
  QuestionMarkCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/solid'

export default function ProfileScreen() {
  const user = {
    name: 'Demo User',
    age: 25,
    city: 'San Francisco',
    bio: 'Love exploring new places and meeting amazing people! 🌟',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    photos: [
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face'
    ],
    interests: ['Travel', 'Coffee', 'Hiking', 'Photography', 'Music'],
    stats: {
      likes: 127,
      matches: 23,
      conversations: 18
    }
  }

  const menuItems = [
    { icon: Cog6ToothIcon, label: 'Settings', color: 'text-gray-600' },
    { icon: BellIcon, label: 'Notifications', color: 'text-blue-500' },
    { icon: HeartIcon, label: 'Boost Profile', color: 'text-pink-500' },
    { icon: StarIcon, label: 'Premium Features', color: 'text-yellow-500' },
    { icon: QuestionMarkCircleIcon, label: 'Help & Support', color: 'text-purple-500' },
    { icon: ArrowRightOnRectangleIcon, label: 'Sign Out', color: 'text-red-500' },
  ]

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-pink-400 to-rose-500 p-6 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <button className="p-2 bg-white/20 rounded-full">
            <Cog6ToothIcon className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-start space-x-4 mb-4">
            <div className="relative">
              <img
                src={user.image}
                alt={user.name}
                className="w-20 h-20 rounded-2xl object-cover"
              />
              <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center shadow-lg">
                <CameraIcon className="w-4 h-4 text-white" />
              </button>
            </div>
            
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                {user.name}, {user.age}
              </h2>
              <div className="flex items-center space-x-1 text-gray-600 mb-2">
                <MapPinIcon className="w-4 h-4" />
                <span className="text-sm">{user.city}</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {user.bio}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 py-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-pink-500">{user.stats.likes}</p>
              <p className="text-xs text-gray-600">Likes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-500">{user.stats.matches}</p>
              <p className="text-xs text-gray-600">Matches</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-500">{user.stats.conversations}</p>
              <p className="text-xs text-gray-600">Chats</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Photos Section */}
      <div className="px-6 -mt-8 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">My Photos</h3>
          <div className="grid grid-cols-3 gap-2">
            {user.photos.map((photo, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="relative aspect-square"
              >
                <img
                  src={photo}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover rounded-xl"
                />
                {index === user.photos.length - 1 && (
                  <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-1">
                        <span className="text-sm font-bold">+</span>
                      </div>
                      <span className="text-xs">Add</span>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Interests Section */}
      <div className="px-6 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Interests</h3>
          <div className="flex flex-wrap gap-2">
            {user.interests.map((interest, index) => (
              <motion.span
                key={interest}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-pink-100 text-pink-700 px-3 py-1.5 rounded-full text-sm font-medium"
              >
                {interest}
              </motion.span>
            ))}
            <button className="border-2 border-dashed border-gray-300 text-gray-500 px-3 py-1.5 rounded-full text-sm font-medium hover:border-pink-300 hover:text-pink-500 transition-colors">
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-6 pb-6">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {menuItems.map((item, index) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="w-full flex items-center space-x-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-b-0"
            >
              <item.icon className={`w-6 h-6 ${item.color}`} />
              <span className="flex-1 text-left font-medium text-gray-900">
                {item.label}
              </span>
              <svg 
                className="w-5 h-5 text-gray-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Version Info */}
      <div className="px-6 pb-20">
        <p className="text-center text-xs text-gray-400">
          SwiftHook Web Demo v1.0.0
        </p>
      </div>
    </div>
  )
}