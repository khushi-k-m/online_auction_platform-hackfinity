import { useState } from "react";

function BidBox({ item }) {
  const [bid, setBid] = useState("");
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}');

  const placeBid = async () => {
    if (!user.name) {
      alert("Please login first!");
      return;
    }
    if (!bid || Number(bid) <= item.currentPrice) {
      alert("Bid must be higher than current price!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auction_id: item.id,
          user_name: user.name,
          amount: Number(bid),
          auction_name: item.name,
          auction_image: item.image
        }),
      });
      if (res.ok) {
        setBid("");
        alert("Bid placed successfully!");
      } else {
        alert("Bid failed!");
      }
    } catch {
      alert("Server offline - bid not placed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {!user.name ? (
        <div className="text-orange-400 text-sm p-2 bg-orange-500/10 rounded border border-orange-500/30">
          👤 Login to place bids
        </div>
      ) : (
        <>
          <div className="text-xs text-slate-400 mb-1">Logged in as {user.name}</div>
          <input
            type="number"
            placeholder="Enter Bid"
            value={bid}
            onChange={(e) => setBid(e.target.value)}
            disabled={loading}
            className="w-full p-2 border rounded mb-2 bg-slate-800 border-slate-600 text-white"
          />
          <button 
            onClick={placeBid} 
            disabled={loading || !bid}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-2 px-4 rounded font-medium transition"
          >
            {loading ? 'Placing...' : `Place Bid ₹${bid || 0}`}
          </button>
        </>
      )}
    </div>
  );
}

export default BidBox;
