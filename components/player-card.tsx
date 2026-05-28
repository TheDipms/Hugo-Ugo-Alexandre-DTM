'use client'

import { motion } from 'framer-motion'
import { RARITY_COLORS, RARITY_LABELS, type Player, type Rarity } from '@/lib/game-store'

interface PlayerCardProps {
  player: Player
  size?: 'small' | 'medium' | 'large'
}

const positionEmoji: Record<string, string> = {
  ATT: '⚡',
  MIL: '🎯',
  DEF: '🛡️',
  GK: '🧤',
}

export function PlayerCard({ player, size = 'medium' }: PlayerCardProps) {
  const colors = RARITY_COLORS[player.rarity]
  
  const sizeClasses = {
    small: 'w-24 h-32',
    medium: 'w-32 h-44',
    large: 'w-48 h-64',
  }
  
  const textSizes = {
    small: { name: 'text-[10px]', rating: 'text-lg', team: 'text-[8px]', position: 'text-xs' },
    medium: { name: 'text-xs', rating: 'text-xl', team: 'text-[10px]', position: 'text-sm' },
    large: { name: 'text-sm', rating: 'text-3xl', team: 'text-xs', position: 'text-base' },
  }
  
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${sizeClasses[size]} ${colors.bg} ${colors.border} border-2 rounded-xl overflow-hidden shadow-xl ${colors.glow ? `shadow-lg ${colors.glow}` : ''} relative`}
    >
      {/* Easter Egg special glow effect */}
      {player.rarity === 'easter-egg' && (
        <motion.div
          className="absolute inset-0"
          animate={{
            background: [
              'radial-gradient(circle at 30% 30%, rgba(16,185,129,0.4) 0%, transparent 50%)',
              'radial-gradient(circle at 70% 70%, rgba(6,182,212,0.4) 0%, transparent 50%)',
              'radial-gradient(circle at 50% 50%, rgba(59,130,246,0.4) 0%, transparent 50%)',
              'radial-gradient(circle at 30% 30%, rgba(16,185,129,0.4) 0%, transparent 50%)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      
      {/* Rarity glow effect for high rarities */}
      {(player.rarity === 'legendaire' || player.rarity === 'mythique') && (
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              'radial-gradient(circle at 30% 30%, rgba(255,215,0,0.3) 0%, transparent 50%)',
              'radial-gradient(circle at 70% 70%, rgba(255,215,0,0.3) 0%, transparent 50%)',
              'radial-gradient(circle at 30% 30%, rgba(255,215,0,0.3) 0%, transparent 50%)',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      )}
      
      {/* Card Header with Rating */}
      <div className="absolute top-1 left-1 flex flex-col items-center">
        <span className={`${textSizes[size].rating} font-black text-white drop-shadow-lg`}>
          {player.rating}
        </span>
        <span className={textSizes[size].position}>
          {positionEmoji[player.position] || '⚽'}
        </span>
      </div>
      
      {/* Rarity Badge */}
      <div className="absolute top-1 right-1">
        <span className={`${textSizes[size].team} font-bold ${colors.text} uppercase tracking-wider`}>
          {RARITY_LABELS[player.rarity].slice(0, 3)}
        </span>
      </div>
      
      {/* Player Visual Area */}
      <div className="absolute inset-0 flex items-center justify-center pt-2 overflow-hidden">
        {player.image ? (
          <img 
            src={player.image} 
            alt={player.name}
            className="w-full h-full object-cover object-top opacity-90"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className="text-4xl opacity-20">⚽</div>
        )}
      </div>
      
      {/* Player Info */}
      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
        <p className={`${textSizes[size].name} font-bold text-white truncate leading-tight`}>
          {player.name}
        </p>
        <p className={`${textSizes[size].team} text-zinc-400 truncate`}>
          {player.team}
        </p>
      </div>
    </motion.div>
  )
}
