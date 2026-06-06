import React, { useState, useEffect } from "react";
import Menu from "./Menu";
import axios from "axios";

const TopBar = () => {
  const [nifty, setNifty] = useState({ price: null, change: null, changePercent: null });
  const [sensex, setSensex] = useState({ price: null, change: null, changePercent: null });
  const [marketOpen, setMarketOpen] = useState(null);
  const [niftyFlash, setNiftyFlash] = useState("");
  const [sensexFlash, setSensexFlash] = useState("");

  const triggerFlash = (prev, current, setFlash) => {
    if (prev && current && current !== prev) {
      setFlash(current > prev ? "flash-green" : "flash-red");
      setTimeout(() => setFlash(""), 1000);
    }
  };

  const fetchIndices = () => {
    axios.get("http://localhost:3002/livePrice/NIFTY_INDEX", { params: { ticker: "^NSEI" } })
      .catch(() => axios.get("http://localhost:3002/livePrice/NIFTYBEES.NS"))
      .then((res) => {
        if (res && res.data && res.data.price) {
          setNifty((prev) => { triggerFlash(prev.price, res.data.price, setNiftyFlash); return res.data; });
          setMarketOpen(res.data.marketState === "REGULAR");
        }
      }).catch(() => {});

    axios.get("http://localhost:3002/livePrice/BSE-500.BO")
      .then((res) => {
        if (res.data.price) {
          setSensex((prev) => { triggerFlash(prev.price, res.data.price, setSensexFlash); return res.data; });
        }
      }).catch(() => {});
  };

  useEffect(() => {
    fetchIndices();
    const interval = setInterval(fetchIndices, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {marketOpen !== null && (
        <div style={{
          background: marketOpen ? "#e6f4ea" : "#fce8e6",
          color: marketOpen ? "#137333" : "#c5221f",
          textAlign: "center",
          padding: "4px",
          fontSize: "12px",
          fontWeight: "bold"
        }}>
          {marketOpen ? "🟢 Market is Open" : "🔴 Market is Closed — Showing Last Traded Price"}
        </div>
      )}
      <div className="topbar-container">
        <div className="indices-container">
          <div className="nifty">
            <p className="index">NIFTY 50</p>
            <p className={`index-points ${niftyFlash}`}>
              {nifty.price ? nifty.price.toFixed(2) : "Loading..."}
            </p>
            <p className="percent" style={{ color: nifty.change >= 0 ? "green" : "red", fontSize: "11px" }}>
              {nifty.change ? `${nifty.change >= 0 ? "▲" : "▼"} ${Math.abs(nifty.changePercent).toFixed(2)}%` : ""}
            </p>
          </div>
          <div className="sensex">
            <p className="index">SENSEX</p>
            <p className={`index-points ${sensexFlash}`}>
              {sensex.price ? sensex.price.toFixed(2) : "Loading..."}
            </p>
            <p className="percent" style={{ color: sensex.change >= 0 ? "green" : "red", fontSize: "11px" }}>
              {sensex.change ? `${sensex.change >= 0 ? "▲" : "▼"} ${Math.abs(sensex.changePercent).toFixed(2)}%` : ""}
            </p>
          </div>
        </div>
        <Menu />
      </div>
      <style>{`
        .flash-green { animation: flashGreen 1s ease; }
        .flash-red { animation: flashRed 1s ease; }
        @keyframes flashGreen {
          0% { background: #00c853; color: white; border-radius: 3px; padding: 2px 4px; }
          100% { background: transparent; }
        }
        @keyframes flashRed {
          0% { background: #d32f2f; color: white; border-radius: 3px; padding: 2px 4px; }
          100% { background: transparent; }
        }
      `}</style>
    </>
  );
};

export default TopBar;


