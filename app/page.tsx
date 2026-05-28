'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Clicker } from '@/components/clicker'
import { PackShop } from '@/components/pack-shop'
import { PackOpening } from '@/components/pack-opening'
import { CollectionView } from '@/components/collection-view'
import { BottomNav, type Tab } from '@/components/bottom-nav'
import { Sparkles, RotateCcw } from 'lucide-react'
import { useGameStore } from '@/lib/game-store'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('clicker')
  const [openingPackId, setOpeningPackId] = useState<string | null>(null)
  const { essence, resetGame } = useGameStore()
  
  return (
    <main className="min-h-screen bg-zinc-950 text-white max-w-lg mx-auto relative">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            FootCards
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('Recommencer le jeu ? Tu perdras toute ta progression.')) {
                  resetGame()
                }
              }}
              className="p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="Recommencer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1 bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-700">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="font-semibold text-amber-300">{essence.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>
      
      {/* Content */}
      <div className="pb-20">
        {activeTab === 'clicker' && (
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-180px)]">
            <Clicker />
          </div>
        )}
        
        {activeTab === 'shop' && (
          <PackShop onOpenPack={(packId) => setOpeningPackId(packId)} />
        )}
        
        {activeTab === 'collection' && (
          <CollectionView />
        )}
      </div>
      
      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Pack Opening Modal */}
      <AnimatePresence>
        {openingPackId && (
          <PackOpening 
            packId={openingPackId} 
            onClose={() => setOpeningPackId(null)} 
          />
        )}
      </AnimatePresence>
    </main>
  )
}
