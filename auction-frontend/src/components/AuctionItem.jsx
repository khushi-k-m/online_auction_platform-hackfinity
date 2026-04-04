import Timer from "./Timer";
import BidBox from "./BidBox";

function AuctionItem({ item, setItem }) {
  return (
    <div style={{ border: "1px solid gray", padding: "20px", margin: "20px" }}>
      <h2>{item.name}</h2>
      <h3>💰 Current Price: ₹{item.currentPrice}</h3>
      <h4>🏆 Highest Bidder: {item.highestBidder}</h4>

      <Timer endTime={item.endTime} setItem={setItem} />

      <BidBox item={item} setItem={setItem} />
    </div>
  );
}

export default AuctionItem;