'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { useGameStore, type Player } from '@/lib/game-store'
import { X, ChevronRight, Flame } from 'lucide-react'
import { PlayerCard } from './player-card'

interface PackOpeningProps {
  packId: string
  onClose: () => void
}

export function PackOpening({ packId, onClose }: PackOpeningProps) {
  const buyPack = useGameStore(state => state.buyPack)
  const [cards, setCards] = useState<Player[]>([])
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [isOpening, setIsOpening] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const hasOpened = useRef(false)
  
  useEffect(() => {
    // Prevent double execution
    if (hasOpened.current) return
    hasOpened.current = true
    
    // Buy pack and get cards
    const newCards = buyPack(packId)
    setCards(newCards)
    
    // Start reveal animation
    setTimeout(() => {
      setIsOpening(false)
      setCurrentIndex(0)
    }, 1500)
  }, [packId, buyPack])
  
  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1)
    } else {
      setShowAll(true)
    }
  }
  
  const currentCard = cards[currentIndex]
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && showAll && onClose()}
    >
      {/* Close button */}
      {showAll && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>
      )}
      
      <AnimatePresence mode="wait">
        {/* Opening Animation */}
        {isOpening && (
          <motion.div
            key="opening"
            initial={{ scale: 0.5, rotateY: 0 }}
            animate={{ scale: 1, rotateY: 360 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="w-40 h-56 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-2xl shadow-amber-500/50"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="text-6xl"
            >
              ⚽
            </motion.div>
          </motion.div>
        )}
        
        {/* Card Reveal */}
        {!isOpening && !showAll && currentCard && (
          <motion.div
            key={`card-${currentIndex}`}
            initial={{ rotateY: 180, scale: 0.8 }}
            animate={{ rotateY: 0, scale: 1 }}
            exit={{ x: -300, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.6, type: 'spring' }}
            className="flex flex-col items-center gap-6"
          >
            {/* Easter Egg special announcement */}
            {currentCard.isEasterEgg && (
              <motion.div
                initial={{ scale: 0, y: -50 }}
                animate={{ scale: 1, y: 0 }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 via-cyan-500 to-blue-600 rounded-full shadow-lg shadow-emerald-500/50"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Flame className="h-6 w-6 text-white" />
                </motion.div>
                <span className="font-bold text-white text-lg">EASTER EGG! x100 BOOST 30s!</span>
                <motion.div
                  animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Flame className="h-6 w-6 text-white" />
                </motion.div>
              </motion.div>
            )}
            
            <PlayerCard player={currentCard} size="large" />
            
            <motion.button
              onClick={handleNext}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl font-bold text-white shadow-lg shadow-amber-500/30"
            >
              <span>{currentIndex < cards.length - 1 ? 'Suivant' : 'Voir tout'}</span>
              <ChevronRight className="h-5 w-5" />
            </motion.button>
            
            <div className="flex gap-2">
              {cards.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${idx <= currentIndex ? 'bg-amber-400' : 'bg-zinc-600'}`}
                />
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Show All Cards */}
        {showAll && (
          <motion.div
            key="all-cards"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg"
          >
            <h2 className="text-2xl font-bold text-white text-center mb-6">
              Cartes obtenues !
            </h2>
            
            <div className="grid grid-cols-3 gap-3">
              {cards.map((card, idx) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <PlayerCard player={card} size="small" />
                </motion.div>
              ))}
            </div>
            
            <motion.button
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="w-full mt-6 py-3 bg-zinc-800 rounded-xl font-semibold text-white hover:bg-zinc-700 transition-colors"
            >
              Fermer
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
