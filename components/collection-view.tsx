'use client'

import { motion } from 'framer-motion'
import { useGameStore, RARITY_COLORS, RARITY_LABELS, type Rarity } from '@/lib/game-store'
import { PlayerCard } from './player-card'
import { Trophy, Star, Lock, CheckCircle } from 'lucide-react'

export function CollectionView() {
  const { cards, collections, completedCollections } = useGameStore()
  
  // Group cards by name and find highest rarity for each
  const uniqueCards = cards.reduce((acc, card) => {
    const existing = acc.get(card.name)
    const rarityOrderMap: Rarity[] = ['commune', 'rare', 'epique', 'legendaire', 'mythique', 'easter-egg']
    
    if (!existing || rarityOrderMap.indexOf(card.rarity) > rarityOrderMap.indexOf(existing.rarity)) {
      acc.set(card.name, card)
    }
    return acc
  }, new Map<string, typeof cards[0]>())
  
  const cardNames = new Set(cards.map(c => c.name))
  
  // Group by rarity for display
  const cardsByRarity = Array.from(uniqueCards.values()).reduce((acc, card) => {
    if (!acc[card.rarity]) acc[card.rarity] = []
    acc[card.rarity].push(card)
    return acc
  }, {} as Record<Rarity, typeof cards>)
  
  const rarityOrder: Rarity[] = ['easter-egg', 'mythique', 'legendaire', 'epique', 'rare', 'commune']
  
  return (
    <div className="p-4 pb-24">
      {/* Collections Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          Collections
        </h2>
        
        <div className="space-y-3">
          {collections.map((collection) => {
            const isCompleted = completedCollections.includes(collection.id)
            const ownedCount = collection.requiredCards.filter(name => cardNames.has(name)).length
            const progress = ownedCount / collection.requiredCards.length
            
            return (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-xl border ${isCompleted ? 'bg-emerald-950/50 border-emerald-500/50' : 'bg-zinc-900 border-zinc-700'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Lock className="h-5 w-5 text-zinc-500" />
                    )}
                    <h3 className="font-bold text-white">{collection.name}</h3>
                  </div>
                  <span className={`text-sm font-semibold ${isCompleted ? 'text-emerald-400' : 'text-zinc-400'}`}>
                    {ownedCount}/{collection.requiredCards.length}
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress * 100}%` }}
                    className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-amber-500'}`}
                  />
                </div>
                
                {/* Required cards */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {collection.requiredCards.map((name) => {
                    const owned = cardNames.has(name)
                    return (
                      <span
                        key={name}
                        className={`text-xs px-2 py-1 rounded-full ${owned ? 'bg-emerald-900/50 text-emerald-300' : 'bg-zinc-800 text-zinc-500'}`}
                      >
                        {name}
                      </span>
                    )
                  })}
                </div>
                
                {/* Bonus */}
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 text-amber-400" />
                  <span className={isCompleted ? 'text-emerald-300' : 'text-zinc-400'}>
                    {collection.bonus}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
      
      {/* Cards by Rarity */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-400" />
          Mes Cartes ({uniqueCards.size})
        </h2>
        
        {cards.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            <p className="text-lg mb-2">Aucune carte</p>
            <p className="text-sm">Ouvre des packs pour commencer ta collection !</p>
          </div>
        ) : (
          <div className="space-y-6">
            {rarityOrder.map((rarity) => {
              const rarityCards = cardsByRarity[rarity]
              if (!rarityCards || rarityCards.length === 0) return null
              
              return (
                <div key={rarity}>
                  <h3 className={`text-sm font-bold ${RARITY_COLORS[rarity].text} mb-3 flex items-center gap-2`}>
                    <span className={`w-3 h-3 rounded-full ${RARITY_COLORS[rarity].bg} ${RARITY_COLORS[rarity].border} border`} />
                    {RARITY_LABELS[rarity]} ({rarityCards.length})
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {rarityCards.map((card) => (
                      <PlayerCard key={card.id} player={card} size="small" />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
