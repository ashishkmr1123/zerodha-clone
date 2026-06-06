import React, { useState, useEffect } from "react";
import axios from "axios";

const Positions = () => {
  const [allPositions, setAllPositions] = useState([]);
  const [livePrices, setLivePrices] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    axios.get("https://zerodha-clone-backend-0o4k.onrender.com/allPositions")
      .then((res) => setAllPositions(res.data));
  }, []);

  const fetchLivePrices = () => {
    allPositions.forEach((stock) => {
      axios.get(`http://localhost:3002/livePrice/${stock.name}`)
        .then((res) => {
          if (res.data.price) {
            setLivePrices((prev) => ({ ...prev, [stock.name]: res.data }));
            setLastUpdated(new Date().toLocaleTimeString());
          }
        }).catch(() => {});
    });
  };

  useEffect(() => {
    if (allPositions.length > 0) {
      fetchLivePrices();
      const interval = setInterval(fetchLivePrices, 30000);
      return () => clearInterval(interval);
    }
  }, [allPositions]);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 className="title">Positions ({allPositions.length})</h3>
        <div style={{ fontSize: "12px", color: "#666" }}>
          {lastUpdated && <span style={{ color: "green" }}>● Live · {lastUpdated}</span>}
          <button onClick={fetchLivePrices} style={{ marginLeft: "10px", padding: "3px 10px", cursor: "pointer" }}>⟳ Refresh</button>
        </div>
      </div>
      <div className="order-table">
        <table>
          <tr>
            <th>Product</th>
            <th>Instrument</th>
            <th>Qty.</th>
            <th>Avg.</th>
            <th>LTP</th>
            <th>P&L</th>
            <th>Chg.</th>
          </tr>
          {allPositions.map((stock, index) => {
            const live = livePrices[stock.name];
            const livePrice = live?.price || stock.price;
            const curValue = livePrice * stock.qty;
            const pnl = curValue - stock.avg * stock.qty;
            const isProfit = pnl >= 0;
            const profClass = isProfit ? "profit" : "loss";
            const dayClass = (live?.change || 0) >= 0 ? "profit" : "loss";
            const dayChg = live ? `${live.change >= 0 ? "+" : ""}${live.changePercent?.toFixed(2)}%` : stock.day;
            return (
              <tr key={index}>
                <td>{stock.product}</td>
                <td>{stock.name}{live && <span style={{ fontSize: "10px", color: "green", marginLeft: "5px" }}>●</span>}</td>
                <td>{stock.qty}</td>
                <td>{stock.avg.toFixed(2)}</td>
                <td style={{ fontWeight: "bold", color: isProfit ? "green" : "red" }}>{livePrice.toFixed(2)}</td>
                <td className={profClass}>{pnl.toFixed(2)}</td>
                <td className={dayClass}>{dayChg}</td>
              </tr>
            );
          })}
        </table>
      </div>
    </>
  );
};

export default Positions;
