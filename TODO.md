# Online Auction Platform - BLACKBOXAI Fix Plan

Current Status: Backend auth.js fixed (duplicate jwt removed). Ready to implement fixes.

## Breakdown of Approved Plan (Step-by-step)

### Phase 1: Auth & Real Bidding (Frontend)
- [x] Step 1.1: Update BidBox.jsx - Add login check, POST to /bids API instead of local setItem
- [x] Step 1.2: Update AuctionItem.jsx - Remove setItem prop dependency
- [x] Step 1.3: Update LoginPage.tsx - Fix API endpoint to /login on backend:3000, implement proper register
- [x] Step 1.4: Backend server.js - Add POST /register endpoint

### Phase 2: Real-time Sync (Fullstack)
- [x] Step 2.1: Backend server.js - Add WS broadcast 'item_update' on admin /admin/auctions PATCH/POST/DELETE
- [x] Step 2.2: Frontend AuctionPage.tsx - Remove fake bid simulator interval, enhance WS for 'item_update' → refetch /auctions
- [x] Step 2.3: Add BroadcastChannel for multi-tab sync

### Phase 3: Persistence & Winner Email
- [x] Step 3.1: Frontend store.ts - Remove hardcoded auctions/localStorage, use API fetch always
- [ ] Step 3.2: Backend server.js - Install/setup nodemailer, add winner email logic (cron or on-end check)
- [ ] Step 3.3: npm i nodemailer in backend/

### Phase 4: Polish
- [ ] Step 4.1: BidBox - Add login modal prompt if not authenticated
- [ ] Step 4.2: Test full flow: login → bid (sync all tabs) → admin edit → refresh persists → winner email

## Next Action
Run `cd backend && node server.js` to verify auth.js fix works.

Progress: 1/15 steps complete (auth.js fixed)

