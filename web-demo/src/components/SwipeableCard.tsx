'use client'

import { useState } from 'react'
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { HeartIcon, XMarkIcon, MapPinIcon } from '@heroicons/react/24/solid'

interface Profile {
  id: number
  name: string
  age: number
  city: string
  distance: number
  image: string
  online: boolean
  bio: string
}

interface SwipeableCardProps {
  profile: Profile
  index: number
  total: number
  onSwipe: (direction: 'left' | 'right') => void
}

export default function SwipeableCard({ profile, index, total, onSwipe }: SwipeableCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-30, 30])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0])

  const handleDragEnd = (event: any, info: PanInfo) => {
    setIsDragging(false)
    const threshold = 100
    
    if (info.offset.x > threshold) {
      onSwipe('right')
    } else if (info.offset.x < -threshold) {
      onSwipe('left')
    }
  }

  const zIndex = total - index

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{
        x,
        rotate,
        opacity,
        zIndex
      }}
      initial={{ scale: 1 - index * 0.05, y: index * -10 }}
      animate={{ 
        scale: isDragging ? 1.05 : 1 - index * 0.05,
        y: isDragging ? 0 : index * -10
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.05 }}
    >
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden h-full max-w-sm mx-auto">
        {/* Image Section */}
        <div className="relative h-3/4">
          <img 
            src={profile.image} 
            alt={profile.name}
            className="w-full h-full object-cover"
          />
          
          {/* Online Status */}
          {profile.online && (
            <div className="absolute top-4 right-4 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Online</span>
            </div>
          )}

          {/* Swipe Indicators */}
          <motion.div
            className="absolute top-1/2 left-8 transform -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: x.get() < -50 ? 1 : 0,
              scale: x.get() < -50 ? 1 : 0.8
            }}
          >
            <div className="bg-red-500 text-white px-4 py-2 rounded-2xl font-bold text-lg flex items-center space-x-2 shadow-lg">
              <XMarkIcon className="w-6 h-6" />
              <span>PASS</span>
            </div>
          </motion.div>

          <motion.div
            className="absolute top-1/2 right-8 transform -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: x.get() > 50 ? 1 : 0,
              scale: x.get() > 50 ? 1 : 0.8
            }}
          >
            <div className="bg-green-500 text-white px-4 py-2 rounded-2xl font-bold text-lg flex items-center space-x-2 shadow-lg">
              <HeartIcon className="w-6 h-6" />
              <span>LIKE</span>
            </div>
          </motion.div>

          {/* Gradient Overlay */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>

        {/* Profile Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="mb-2">
            <h2 className="text-2xl font-bold">
              {profile.name}, {profile.age}
            </h2>
          </div>
          
          <div className="flex items-center space-x-1 mb-2">
            <MapPinIcon className="w-4 h-4" />
            <span className="text-sm">
              {profile.city} • {profile.distance} mi away
            </span>
          </div>

          <p className="text-sm opacity-90 line-clamp-2">
            {profile.bio}
          </p>
        </div>
      </div>
    </motion.div>
  )
}