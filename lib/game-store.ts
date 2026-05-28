import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Rarity = 'commune' | 'rare' | 'epique' | 'legendaire' | 'mythique' | 'easter-egg'

export interface Player {
  id: string
  name: string
  team: string
  position: string
  rating: number
  rarity: Rarity
  image: string
  isEasterEgg?: boolean
}

// Easter Egg card - Matteo
const EASTER_EGG_CARD: Omit<Player, 'id' | 'rarity'> = {
  name: 'Mattéo Bellonnet',
  team: 'FC Talent',
  position: 'ATT',
  rating: 99,
  image: '/players/matteo.png',
}

export interface Pack {
  id: string
  name: string
  price: number
  cardCount: number
  guaranteedRarity: Rarity | null
  image: string
}

export interface Collection {
  id: string
  name: string
  requiredCards: string[]
  bonus: string
  bonusValue: number
}

interface GameState {
  essence: number
  essencePerClick: number
  totalClicks: number
  cards: Player[]
  packs: Pack[]
  collections: Collection[]
  completedCollections: string[]
  
  // Easter Egg boost
  boostActive: boolean
  boostEndTime: number | null
  boostMultiplier: number
  
  // Actions
  click: () => void
  buyPack: (packId: string) => Player[]
  addCard: (card: Player) => void
  checkCollections: () => void
  upgradeClickPower: () => void
  resetGame: () => void
  activateBoost: (multiplier: number, durationMs: number) => void
  checkBoostExpired: () => void
}

const PLAYERS_DATA: Omit<Player, 'id' | 'rarity'>[] = [
  // PSG
  { name: 'Ousmane Dembélé', team: 'PSG', position: 'ATT', rating: 87, image: '/players/dembele.jpg' },
  { name: 'Bradley Barcola', team: 'PSG', position: 'ATT', rating: 83, image: '/players/barcola.jpg' },
  { name: 'Achraf Hakimi', team: 'PSG', position: 'DEF', rating: 86, image: '/players/hakimi.jpg' },
  { name: 'Vitinha', team: 'PSG', position: 'MIL', rating: 85, image: '/players/vitinha.jpg' },
  { name: 'Marquinhos', team: 'PSG', position: 'DEF', rating: 87, image: '/players/marquinhos.jpg' },
  { name: 'Gianluigi Donnarumma', team: 'PSG', position: 'GK', rating: 88, image: '/players/donnarumma.jpg' },
  // Monaco
  { name: 'Wissam Ben Yedder', team: 'Monaco', position: 'ATT', rating: 83, image: '/players/benyedder.jpg' },
  { name: 'Aleksandr Golovin', team: 'Monaco', position: 'MIL', rating: 82, image: '/players/golovin.jpg' },
  // Marseille
  { name: 'Pierre-Emerick Aubameyang', team: 'OM', position: 'ATT', rating: 82, image: '/players/aubameyang.jpg' },
  { name: 'Amine Harit', team: 'OM', position: 'MIL', rating: 79, image: '/players/harit.jpg' },
  { name: 'Jonathan Clauss', team: 'OM', position: 'DEF', rating: 81, image: '/players/clauss.jpg' },
  // Lyon
  { name: 'Alexandre Lacazette', team: 'OL', position: 'ATT', rating: 82, image: '/players/lacazette.jpg' },
  { name: 'Rayan Cherki', team: 'OL', position: 'MIL', rating: 79, image: '/players/cherki.jpg' },
  // Lille
  { name: 'Jonathan David', team: 'LOSC', position: 'ATT', rating: 84, image: '/players/david.jpg' },
  { name: 'Rémy Cabella', team: 'LOSC', position: 'MIL', rating: 78, image: '/players/cabella.jpg' },
  // Lens
  { name: 'Elye Wahi', team: 'Lens', position: 'ATT', rating: 78, image: '/players/wahi.jpg' },
]

const PACKS: Pack[] = [
  { id: 'starter', name: 'Pack Starter', price: 100, cardCount: 3, guaranteedRarity: null, image: '/packs/starter.png' },
  { id: 'premium', name: 'Pack Premium', price: 500, cardCount: 5, guaranteedRarity: 'rare', image: '/packs/premium.png' },
  { id: 'elite', name: 'Pack Elite', price: 2000, cardCount: 5, guaranteedRarity: 'epique', image: '/packs/elite.png' },
  { id: 'legendary', name: 'Pack Légendaire', price: 10000, cardCount: 7, guaranteedRarity: 'legendaire', image: '/packs/legendary.png' },
]

const COLLECTIONS: Collection[] = [
  { id: 'psg', name: 'Parisiens', requiredCards: ['Ousmane Dembélé', 'Bradley Barcola', 'Achraf Hakimi', 'Vitinha'], bonus: 'Essence +50%', bonusValue: 1.5 },
  { id: 'om', name: 'Olympiens', requiredCards: ['Pierre-Emerick Aubameyang', 'Amine Harit', 'Jonathan Clauss'], bonus: 'Essence +75%', bonusValue: 1.75 },
  { id: 'ol', name: 'Gones', requiredCards: ['Alexandre Lacazette', 'Rayan Cherki'], bonus: 'Essence +50%', bonusValue: 1.5 },
  { id: 'attackers', name: 'Buteurs de Ligue 1', requiredCards: ['Jonathan David', 'Alexandre Lacazette', 'Pierre-Emerick Aubameyang', 'Ousmane Dembélé'], bonus: 'Essence +100%', bonusValue: 2 },
]

function getRandomRarity(guaranteedMin: Rarity | null): Rarity {
  const rarities: { rarity: Rarity; weight: number }[] = [
    { rarity: 'commune', weight: 60 },
    { rarity: 'rare', weight: 25 },
    { rarity: 'epique', weight: 10 },
    { rarity: 'legendaire', weight: 4 },
    { rarity: 'mythique', weight: 1 },
  ]
  
  const rarityOrder: Rarity[] = ['commune', 'rare', 'epique', 'legendaire', 'mythique']
  const minIndex = guaranteedMin ? rarityOrder.indexOf(guaranteedMin) : 0
  
  const filteredRarities = rarities.filter((_, index) => index >= minIndex)
  const totalWeight = filteredRarities.reduce((sum, r) => sum + r.weight, 0)
  
  let random = Math.random() * totalWeight
  for (const r of filteredRarities) {
    random -= r.weight
    if (random <= 0) return r.rarity
  }
  
  return filteredRarities[0].rarity
}

function generateCard(guaranteedRarity: Rarity | null): Player {
  const playerData = PLAYERS_DATA[Math.floor(Math.random() * PLAYERS_DATA.length)]
  const rarity = getRandomRarity(guaranteedRarity)
  
  return {
    ...playerData,
    id: `${playerData.name}-${rarity}-${Date.now()}-${Math.random()}`,
    rarity,
  }
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      essence: 0,
      essencePerClick: 1,
      totalClicks: 0,
      cards: [],
      packs: PACKS,
      collections: COLLECTIONS,
      completedCollections: [],
      boostActive: false,
      boostEndTime: null,
      boostMultiplier: 1,
      
      click: () => {
        const state = get()
        let multiplier = 1
        
        // Apply collection bonuses
        for (const collectionId of state.completedCollections) {
          const collection = state.collections.find(c => c.id === collectionId)
          if (collection) {
            multiplier *= collection.bonusValue
          }
        }
        
        // Apply Easter Egg boost if active
        if (state.boostActive && state.boostEndTime && Date.now() < state.boostEndTime) {
          multiplier *= state.boostMultiplier
        }
        
        set({
          essence: state.essence + Math.floor(state.essencePerClick * multiplier),
          totalClicks: state.totalClicks + 1,
        })
      },
      
      buyPack: (packId: string) => {
        const state = get()
        const pack = state.packs.find(p => p.id === packId)
        
        if (!pack || state.essence < pack.price) return []
        
        const newCards: Player[] = []
        let hasEasterEgg = false
        
        // Generate cards
        for (let i = 0; i < pack.cardCount; i++) {
          // Last card gets guaranteed rarity if applicable
          const isLastCard = i === pack.cardCount - 1
          const guaranteedRarity = isLastCard ? pack.guaranteedRarity : null
          newCards.push(generateCard(guaranteedRarity))
        }
        
        // 50% chance to get Easter Egg card in starter pack
        if (packId === 'starter' && Math.random() < 0.5) {
          const easterEggCard: Player = {
            ...EASTER_EGG_CARD,
            id: `matteo-easter-egg-${Date.now()}`,
            rarity: 'easter-egg' as Rarity,
            isEasterEgg: true,
          }
          newCards.push(easterEggCard)
          hasEasterEgg = true
        }
        
        // Activate boost immediately if Easter Egg was found
        if (hasEasterEgg) {
          set({
            essence: state.essence - pack.price,
            cards: [...state.cards, ...newCards],
            boostActive: true,
            boostEndTime: Date.now() + 30000,
            boostMultiplier: 100,
          })
        } else {
          set({
            essence: state.essence - pack.price,
            cards: [...state.cards, ...newCards],
          })
        }
        
        // Check collections after adding cards
        setTimeout(() => get().checkCollections(), 100)
        
        return newCards
      },
      
      addCard: (card: Player) => {
        set(state => ({
          cards: [...state.cards, card],
        }))
      },
      
      checkCollections: () => {
        const state = get()
        const cardNames = new Set(state.cards.map(c => c.name))
        const newCompletedCollections: string[] = []
        
        for (const collection of state.collections) {
          if (state.completedCollections.includes(collection.id)) continue
          
          const hasAllCards = collection.requiredCards.every(name => cardNames.has(name))
          if (hasAllCards) {
            newCompletedCollections.push(collection.id)
          }
        }
        
        if (newCompletedCollections.length > 0) {
          set({
            completedCollections: [...state.completedCollections, ...newCompletedCollections],
          })
        }
      },
      
      upgradeClickPower: () => {
        const state = get()
        const upgradeCost = state.essencePerClick * 100
        
        if (state.essence >= upgradeCost) {
          set({
            essence: state.essence - upgradeCost,
            essencePerClick: state.essencePerClick + 1,
          })
        }
      },
      
      resetGame: () => {
        set({
          essence: 0,
          essencePerClick: 1,
          totalClicks: 0,
          cards: [],
          completedCollections: [],
          boostActive: false,
          boostEndTime: null,
          boostMultiplier: 1,
        })
      },
      
      activateBoost: (multiplier: number, durationMs: number) => {
        set({
          boostActive: true,
          boostEndTime: Date.now() + durationMs,
          boostMultiplier: multiplier,
        })
      },
      
      checkBoostExpired: () => {
        const state = get()
        if (state.boostActive && state.boostEndTime && Date.now() >= state.boostEndTime) {
          set({
            boostActive: false,
            boostEndTime: null,
            boostMultiplier: 1,
          })
        }
      },
    }),
    {
      name: 'football-cards-game',
    }
  )
)

export const RARITY_COLORS: Record<Rarity, { bg: string; border: string; text: string; glow: string }> = {
  commune: { bg: 'bg-zinc-700', border: 'border-zinc-500', text: 'text-zinc-300', glow: '' },
  rare: { bg: 'bg-blue-900', border: 'border-blue-500', text: 'text-blue-300', glow: 'shadow-blue-500/50' },
  epique: { bg: 'bg-purple-900', border: 'border-purple-500', text: 'text-purple-300', glow: 'shadow-purple-500/50' },
  legendaire: { bg: 'bg-amber-900', border: 'border-amber-500', text: 'text-amber-300', glow: 'shadow-amber-500/50' },
  mythique: { bg: 'bg-gradient-to-br from-pink-900 via-red-900 to-orange-900', border: 'border-pink-400', text: 'text-pink-200', glow: 'shadow-pink-500/70' },
  'easter-egg': { bg: 'bg-gradient-to-br from-emerald-600 via-cyan-500 to-blue-600', border: 'border-emerald-300', text: 'text-emerald-100', glow: 'shadow-emerald-400/80' },
}

export const RARITY_LABELS: Record<Rarity, string> = {
  commune: 'Commune',
  rare: 'Rare',
  epique: 'Épique',
  legendaire: 'Légendaire',
  mythique: 'Mythique',
  'easter-egg': 'EASTER EGG',
}
