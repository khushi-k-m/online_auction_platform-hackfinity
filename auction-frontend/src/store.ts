// Auction types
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

// Pure utility functions - no localStorage/hardcoded fallback
export async function fetchAuctions(): Promise<Auction[]> {
  try {
    const res = await fetch('http://localhost:3000/auctions');
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    return data;
  } catch {
    console.warn('API fetch failed - using empty list');
    return [];
  }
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

