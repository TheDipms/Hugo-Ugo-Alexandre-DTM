'use client'

import { motion } from 'framer-motion'
import { MousePointerClick, Package, Album } from 'lucide-react'

export type Tab = 'clicker' | 'shop' | 'collection'

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'clicker', label: 'Clicker', icon: <MousePointerClick className="h-5 w-5" /> },
    { id: 'shop', label: 'Packs', icon: <Package className="h-5 w-5" /> },
    { id: 'collection', label: 'Collection', icon: <Album className="h-5 w-5" /> },
  ]
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-zinc-900/95 backdrop-blur border-t border-zinc-800 safe-area-pb">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="relative flex flex-col items-center gap-1 px-6 py-2"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-amber-500/10 rounded-xl"
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <span className={isActive ? 'text-amber-400' : 'text-zinc-500'}>
                {tab.icon}
              </span>
              <span className={`text-xs font-medium ${isActive ? 'text-amber-400' : 'text-zinc-500'}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
