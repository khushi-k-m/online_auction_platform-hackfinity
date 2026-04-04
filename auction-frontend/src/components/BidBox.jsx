import { useState } from "react";

function BidBox({ item, setItem }) {
  const [bid, setBid] = useState("");
  const [name, setName] = useState("");

  const placeBid = () => {
    if (bid > item.currentPrice) {
      setItem({
        ...item,
        currentPrice: bid,
        highestBidder: name,
      });
      setBid("");
    } else {
      alert("Bid must be higher than current price!");
    }
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <br />
      <input
        type="number"
        placeholder="Enter Bid"
        value={bid}
        onChange={(e) => setBid(e.target.value)}
      />
      <br />
      <button onClick={placeBid}>Place Bid</button>
    </div>
  );
}

export default BidBox;