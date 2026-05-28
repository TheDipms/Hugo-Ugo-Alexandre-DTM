'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useCallback, useEffect } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Sparkles, Zap, TrendingUp, Flame } from 'lucide-react'

interface ClickEffect {
  id: number
  x: number
  y: number
  value: number
}

export function Clicker() {
  const { 
    essence, 
    essencePerClick, 
    totalClicks, 
    click, 
    upgradeClickPower, 
    completedCollections, 
    collections,
    boostActive,
    boostEndTime,
    boostMultiplier,
    checkBoostExpired
  } = useGameStore()
  const [clickEffects, setClickEffects] = useState<ClickEffect[]>([])
  const [timeLeft, setTimeLeft] = useState(0)
  
  // Check boost expiration and update timer
  useEffect(() => {
    // Check immediately on mount
    checkBoostExpired()
    
    if (!boostActive || !boostEndTime) {
      setTimeLeft(0)
      return
    }
    
    // Set initial time
    setTimeLeft(Math.max(0, boostEndTime - Date.now()))
    
    const interval = setInterval(() => {
      const remaining = Math.max(0, boostEndTime - Date.now())
      setTimeLeft(remaining)
      
      if (remaining <= 0) {
        checkBoostExpired()
      }
    }, 100)
    
    return () => clearInterval(interval)
  }, [boostActive, boostEndTime, checkBoostExpired])
  
  // Calculate multiplier
  let multiplier = 1
  for (const collectionId of completedCollections) {
    const collection = collections.find(c => c.id === collectionId)
    if (collection) {
      multiplier *= collection.bonusValue
    }
  }
  
  // Apply boost multiplier
  if (boostActive && boostEndTime && Date.now() < boostEndTime) {
    multiplier *= boostMultiplier
  }
  
  const actualEssencePerClick = Math.floor(essencePerClick * multiplier)
  const upgradeCost = essencePerClick * 100
  
  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    click()
    
    const newEffect: ClickEffect = {
      id: Date.now() + Math.random(),
      x,
      y,
      value: actualEssencePerClick,
    }
    
    setClickEffects(prev => [...prev, newEffect])
    
    setTimeout(() => {
      setClickEffects(prev => prev.filter(effect => effect.id !== newEffect.id))
    }, 1000)
  }, [click, actualEssencePerClick])
  
  return (
    <div className="flex flex-col items-center gap-6 p-6">
      {/* Essence Counter */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 text-amber-400">
          <Sparkles className="h-6 w-6" />
          <span className="text-3xl font-bold">{essence.toLocaleString()}</span>
        </div>
        <p className="text-sm text-zinc-400 mt-1">Essence</p>
      </div>
      
      {/* Stats */}
      <div className="flex gap-6 text-sm text-zinc-400">
        <div className="flex items-center gap-1">
          <Zap className="h-4 w-4 text-amber-500" />
          <span>+{actualEssencePerClick}/click</span>
        </div>
        <div>
          <span>{totalClicks.toLocaleString()} clicks</span>
        </div>
      </div>
      
      {/* Boost indicator */}
      {boostActive && boostEndTime && Date.now() < boostEndTime && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-2 text-sm bg-gradient-to-r from-emerald-600 via-cyan-500 to-blue-600 px-4 py-2 rounded-full shadow-lg shadow-emerald-500/50"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Flame className="h-5 w-5 text-white" />
          </motion.div>
          <span className="font-bold text-white">x{boostMultiplier} BOOST!</span>
          <span className="text-emerald-100 font-mono">{Math.ceil(timeLeft / 1000)}s</span>
        </motion.div>
      )}
      
      {/* Collection multiplier indicator */}
      {multiplier > 1 && !boostActive && (
        <div className="flex items-center gap-1 text-sm text-emerald-400 bg-emerald-950/50 px-3 py-1 rounded-full">
          <TrendingUp className="h-4 w-4" />
          <span>x{multiplier.toFixed(2)} bonus collections</span>
        </div>
      )}
      
      {/* Main Clicker Button */}
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.95 }}
        className="relative w-48 h-48 rounded-full bg-gradient-to-br from-amber-500 via-amber-600 to-orange-700 shadow-2xl shadow-amber-500/30 border-4 border-amber-400/50 flex items-center justify-center overflow-hidden select-none"
      >
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
          <div className="text-6xl">⚽</div>
        </div>
        
        {/* Click Effects */}
        <AnimatePresence>
          {clickEffects.map(effect => (
            <motion.div
              key={effect.id}
              initial={{ opacity: 1, y: 0, x: effect.x - 24, scale: 0.5 }}
              animate={{ opacity: 0, y: -60, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute text-amber-300 font-bold text-xl pointer-events-none"
              style={{ top: effect.y }}
            >
              +{effect.value}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Pulse effect */}
        <motion.div
          className="absolute inset-0 rounded-full bg-amber-400/20"
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.button>
      
      {/* Upgrade Button */}
      <motion.button
        onClick={upgradeClickPower}
        disabled={essence < upgradeCost}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
      >
        <TrendingUp className="h-5 w-5" />
        <span>Upgrade (+1/click)</span>
        <span className="text-emerald-200 ml-2">{upgradeCost.toLocaleString()} essence</span>
      </motion.button>
    </div>
  )
}
