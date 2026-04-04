import { useEffect, useState } from "react";

function Timer({ endTime, setItem }) {
  const [timeLeft, setTimeLeft] = useState(endTime - Date.now());
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = endTime - Date.now();
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        setEnded(true);

        setItem((prev) => ({
          ...prev,
          winner: prev.highestBidder,
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {ended ? (
        <h2 style={{ color: "green" }}>
          🎉 Auction Ended! Winner: {ended ? "Check Above" : ""}
        </h2>
      ) : (
        <h3>⏱️ Time Left: {Math.floor(timeLeft / 1000)} sec</h3>
      )}
    </div>
  );
}

export default Timer;