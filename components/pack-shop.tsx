'use client'

import { motion } from 'framer-motion'
import { useGameStore, RARITY_LABELS, type Pack } from '@/lib/game-store'
import { Package, Sparkles, Lock } from 'lucide-react'

interface PackShopProps {
  onOpenPack: (packId: string) => void
}

export function PackShop({ onOpenPack }: PackShopProps) {
  const { essence, packs } = useGameStore()
  
  const getPackGradient = (packId: string) => {
    switch (packId) {
      case 'starter':
        return 'from-zinc-700 to-zinc-800'
      case 'premium':
        return 'from-blue-700 to-blue-900'
      case 'elite':
        return 'from-purple-700 to-purple-900'
      case 'legendary':
        return 'from-amber-600 to-orange-800'
      default:
        return 'from-zinc-700 to-zinc-800'
    }
  }
  
  const getPackGlow = (packId: string) => {
    switch (packId) {
      case 'starter':
        return ''
      case 'premium':
        return 'shadow-blue-500/30'
      case 'elite':
        return 'shadow-purple-500/30'
      case 'legendary':
        return 'shadow-amber-500/40'
      default:
        return ''
    }
  }
  
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Package className="h-5 w-5 text-amber-400" />
        Boutique de Packs
      </h2>
      
      <div className="grid grid-cols-2 gap-4">
        {packs.map((pack, index) => {
          const canAfford = essence >= pack.price
          
          return (
            <motion.button
              key={pack.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => canAfford && onOpenPack(pack.id)}
              disabled={!canAfford}
              whileHover={canAfford ? { scale: 1.03, y: -4 } : {}}
              whileTap={canAfford ? { scale: 0.98 } : {}}
              className={`relative p-4 rounded-xl bg-gradient-to-br ${getPackGradient(pack.id)} border border-white/10 text-left shadow-xl ${getPackGlow(pack.id)} ${!canAfford ? 'opacity-60' : ''}`}
            >
              {/* Pack Visual */}
              <div className="relative h-24 mb-3 flex items-center justify-center">
                <div className={`w-16 h-20 rounded-lg bg-gradient-to-br ${getPackGradient(pack.id)} border-2 border-white/20 flex items-center justify-center transform rotate-3 shadow-lg`}>
                  <span className="text-2xl">📦</span>
                </div>
                <div className={`absolute w-16 h-20 rounded-lg bg-gradient-to-br ${getPackGradient(pack.id)} border-2 border-white/30 flex items-center justify-center transform -rotate-3 -translate-x-2 shadow-lg`}>
                  <span className="text-2xl">⚽</span>
                </div>
              </div>
              
              {/* Pack Info */}
              <h3 className="font-bold text-white text-sm mb-1">{pack.name}</h3>
              <p className="text-xs text-zinc-300 mb-2">{pack.cardCount} cartes</p>
              
              {/* Guaranteed Rarity */}
              {pack.guaranteedRarity && (
                <div className="text-xs text-amber-300 mb-2">
                  Min. {RARITY_LABELS[pack.guaranteedRarity]}
                </div>
              )}
              
              {/* Price */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span className="font-bold text-amber-300">{pack.price.toLocaleString()}</span>
                </div>
                {!canAfford && (
                  <Lock className="h-4 w-4 text-zinc-400" />
                )}
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
