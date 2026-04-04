// Shared global state via localStorage + custom events
export type Auction = {
  id: number
  name: string
  image: string
  imageUrl?: string
  currentPrice: number
  startPrice: number
  highestBidder: string
  endTime: number
  category: string
  description: string
  totalBids: number
  condition: string
  seller: string
}

export type OwnedItem = {
  id: number
  auctionId: number
  name: string
  image: string
  pricePaid: number
  purchasedAt: string
  status: 'owned' | 'returned' | 'reselling' | 'resold'
  category: string
  description: string
  condition: string
  resellPrice?: number
  resoldTo?: string
  resoldAt?: string
  returnReason?: string
}

export const AUCTIONS: Auction[] = [
  { id: 1,  name: 'Antique Clock',        image: '🕰️', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Antique_clock.jpg/320px-Antique_clock.jpg',          currentPrice: 4000,  startPrice: 4000,  highestBidder: 'Rahul K.',  endTime: Date.now() + 300000,  category: 'Timepieces',   description: 'Vintage wall clock, 19th century craftsmanship',          totalBids: 5,  condition: 'Pre-owned', seller: 'HeritageVault' },
  { id: 2,  name: 'Old Coin Collection',  image: '🪙', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Coins_of_the_world.jpg/320px-Coins_of_the_world.jpg',       currentPrice: 3000,  startPrice: 3000,  highestBidder: 'Priya S.',  endTime: Date.now() + 600000,  category: 'Collectibles', description: 'Rare coins from Mughal & British India era',               totalBids: 8,  condition: 'Pre-owned', seller: 'CoinMuseum' },
  { id: 3,  name: 'Vintage Camera',       image: '📷', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Vintage_camera.jpg/320px-Vintage_camera.jpg',            currentPrice: 6000,  startPrice: 6000,  highestBidder: 'Amit V.',   endTime: Date.now() + 180000,  category: 'Collectibles', description: 'Old film camera, fully functional, 1960s model',           totalBids: 12, condition: 'Pre-owned', seller: 'RetroFinds' },
  { id: 4,  name: 'Royal Painting',       image: '🖼️', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/240px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg', currentPrice: 8000,  startPrice: 8000,  highestBidder: 'Sneha M.',  endTime: Date.now() + 900000,  category: 'Art',          description: 'Ancient royal portrait, oil on canvas, 18th century',    totalBids: 7,  condition: 'Original',  seller: 'ArtGallery Delhi' },
  { id: 5,  name: 'Antique Vase',         image: '🏺', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Camponotus_flavomarginatus_ant.jpg/320px-Camponotus_flavomarginatus_ant.jpg', currentPrice: 5000,  startPrice: 5000,  highestBidder: 'Kiran P.',  endTime: Date.now() + 1200000, category: 'Pottery',      description: 'Rare hand-painted ceramic vase, Ming dynasty style',      totalBids: 6,  condition: 'Pre-owned', seller: 'HeritageVault' },
  { id: 6,  name: 'Old Sword',            image: '⚔️', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Sword_of_Damocles.jpg/320px-Sword_of_Damocles.jpg',              currentPrice: 9000,  startPrice: 9000,  highestBidder: 'Raj T.',    endTime: Date.now() + 450000,  category: 'Weapons',      description: 'Historic battle sword, Rajput era, with original sheath',  totalBids: 15, condition: 'Pre-owned', seller: 'WarRelics' },
  { id: 7,  name: 'Vintage Radio',        image: '📻', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Radiogram_%28PSF%29.jpg/320px-Radiogram_%28PSF%29.jpg',            currentPrice: 3500,  startPrice: 3500,  highestBidder: 'Dev M.',    endTime: Date.now() + 720000,  category: 'Collectibles', description: 'Old wooden music radio, 1940s, working condition',         totalBids: 9,  condition: 'Pre-owned', seller: 'RetroFinds' },
  { id: 8,  name: 'Ancient Sculpture',    image: '🗿', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/%22The_Thinker%22_Rodin.jpg/240px-%22The_Thinker%22_Rodin.jpg',    currentPrice: 7000,  startPrice: 7000,  highestBidder: 'Anita R.',  endTime: Date.now() + 1500000, category: 'Art',          description: 'Stone sculpture, South Indian temple art, 200+ years',    totalBids: 4,  condition: 'Original',  seller: 'ArtGallery Delhi' },
  { id: 9,  name: 'Rare Book',            image: '📜', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg/240px-Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg', currentPrice: 4500,  startPrice: 4500,  highestBidder: 'Meera J.',  endTime: Date.now() + 1800000, category: 'Manuscripts', description: 'Ancient manuscript, handwritten Sanskrit text',             totalBids: 3,  condition: 'Pre-owned', seller: 'BookVault' },
  { id: 10, name: 'Classic Watch',        image: '⌚', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Tsunami_by_hokusai_19th_century.jpg/320px-Tsunami_by_hokusai_19th_century.jpg', currentPrice: 10000, startPrice: 10000, highestBidder: 'Vikram S.', endTime: Date.now() + 2100000, category: 'Timepieces',  description: 'Luxury vintage pocket watch, Swiss movement, 1920s',       totalBids: 18, condition: 'Pre-owned', seller: 'LuxuryVault' },
]

export function getAuctions(): Auction[] {
  try {
    const saved = localStorage.getItem('admin_items')
    return saved ? JSON.parse(saved) : AUCTIONS.map(a => ({ ...a }))
  } catch { return AUCTIONS.map(a => ({ ...a })) }
}

export function saveAuctions(items: Auction[]) {
  localStorage.setItem('admin_items', JSON.stringify(items))
  window.dispatchEvent(new Event('admin_items_updated'))
}

export function getOwnedItems(): OwnedItem[] {
  try { return JSON.parse(localStorage.getItem('owned_items') || '[]') } catch { return [] }
}

export function saveOwnedItems(items: OwnedItem[]) {
  localStorage.setItem('owned_items', JSON.stringify(items))
  window.dispatchEvent(new Event('owned_items_updated'))
}

export function addOwnedItem(auction: Auction, pricePaid: number) {
  const items = getOwnedItems()
  const exists = items.find(i => i.auctionId === auction.id)
  if (exists) return
  items.push({
    id: Date.now(),
    auctionId: auction.id,
    name: auction.name,
    image: auction.image,
    pricePaid,
    purchasedAt: new Date().toISOString(),
    status: 'owned',
    category: auction.category,
    description: auction.description,
    condition: auction.condition,
  })
  saveOwnedItems(items)
}

export function returnItem(itemId: number, reason: string) {
  const items = getOwnedItems()
  const updated = items.map(i => i.id === itemId ? { ...i, status: 'returned' as const, returnReason: reason } : i)
  saveOwnedItems(updated)
}

export function listForResell(itemId: number, price: number) {
  const items = getOwnedItems()
  const updated = items.map(i => i.id === itemId ? { ...i, status: 'reselling' as const, resellPrice: price } : i)
  saveOwnedItems(updated)
}

export function markResold(itemId: number, buyerName: string) {
  const items = getOwnedItems()
  const updated = items.map(i =>
    i.id === itemId ? { ...i, status: 'resold' as const, resoldTo: buyerName, resoldAt: new Date().toISOString() } : i
  )
  saveOwnedItems(updated)
}
