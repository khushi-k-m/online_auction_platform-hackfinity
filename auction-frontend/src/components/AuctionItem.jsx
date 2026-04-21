import Timer from "./Timer";
import BidBox from "./BidBox";

function AuctionItem({ item }) {
  return (
    <div style={{ border: "1px solid gray", padding: "20px", margin: "20px" }}>
      <h2>{item.name}</h2>
      <h3>💰 Current Price: ₹{item.currentPrice}</h3>
      <h4>🏆 Highest Bidder: {item.highestBidder}</h4>

      <Timer endTime={item.endTime} />

      <BidBox item={item} />
    </div>
  );
}

export default AuctionItem;
