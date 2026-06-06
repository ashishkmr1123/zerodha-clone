import React, { useState, useEffect } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";

const STOCKS = ["HDFCBANK","BHARTIARTL","HINDUNILVR","INFY","ITC","KPITTECH","M&M","RELIANCE","SBIN","TATAPOWER","TCS","WIPRO"];

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [livePrices, setLivePrices] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    axios.get("https://zerodha-clone-backend-0o4k.onrender.com/allHoldings")
      .then((res) => setAllHoldings(res.data));
  }, []);

  const fetchLivePrices = () => {
    STOCKS.forEach((symbol) => {
      axios.get(`http://localhost:3002/livePrice/${symbol}`)
        .then((res) => {
          if (res.data.price) {
            setLivePrices((prev) => ({ ...prev, [symbol]: res.data }));
            setLastUpdated(new Date().toLocaleTimeString());
          }
        }).catch(() => {});
    });
  };

  useEffect(() => {
    fetchLivePrices();
    const interval = setInterval(fetchLivePrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const getPrice = (stock) => livePrices[stock.name]?.price || stock.price;

  const totalInvested = allHoldings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const totalCurrent = allHoldings.reduce((sum, s) => sum + getPrice(s) * s.qty, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? ((totalPnL / totalInvested) * 100).toFixed(2) : 0;

  const labels = allHoldings.map((s) => s.name);
  const data = {
    labels,
    datasets: [{
      label: "Stock Price",
      data: allHoldings.map((s) => getPrice(s)),
      backgroundColor: "rgba(255, 99, 132, 0.5)",
    }],
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 className="title">Holdings ({allHoldings.length})</h3>
        <div style={{ fontSize: "12px", color: "#666" }}>
          {lastUpdated && <span style={{ color: "green" }}>● Live · {lastUpdated}</span>}
          <button onClick={fetchLivePrices} style={{ marginLeft: "10px", padding: "3px 10px", cursor: "pointer" }}>⟳ Refresh</button>
        </div>
      </div>

      <div className="order-table">
        <table>
          <tr>
            <th>Instrument</th><th>Qty.</th><th>Avg. cost</th><th>LTP</th>
            <th>Cur. val</th><th>P&L</th><th>Net chg.</th><th>Day chg.</th>
          </tr>
          {allHoldings.map((stock, index) => {
            const live = livePrices[stock.name];
            const livePrice = live?.price || stock.price;
            const curValue = livePrice * stock.qty;
            const pnl = curValue - stock.avg * stock.qty;
            const isProfit = pnl >= 0;
            const profClass = isProfit ? "profit" : "loss";
            const dayClass = (live?.change || 0) >= 0 ? "profit" : "loss";
            const dayChg = live ? `${live.change >= 0 ? "+" : ""}${live.changePercent?.toFixed(2)}%` : stock.day;
            const netChg = live ? `${pnl >= 0 ? "+" : ""}${((pnl / (stock.avg * stock.qty)) * 100).toFixed(2)}%` : stock.net;
            return (
              <tr key={index}>
                <td>{stock.name}{live && <span style={{ fontSize: "10px", color: "green", marginLeft: "5px" }}>●</span>}</td>
                <td>{stock.qty}</td>
                <td>{stock.avg.toFixed(2)}</td>
                <td style={{ fontWeight: "bold", color: isProfit ? "green" : "red" }}>{livePrice.toFixed(2)}</td>
                <td>{curValue.toFixed(2)}</td>
                <td className={profClass}>{pnl.toFixed(2)}</td>
                <td className={profClass}>{netChg}</td>
                <td className={dayClass}>{dayChg}</td>
              </tr>
            );
          })}
        </table>
      </div>

      <div className="dashboard-row">
        <div className="dashboard-col">
          <h5>{totalInvested.toFixed(2)}</h5>
          <p>Total investment</p>
        </div>
        <div className="dashboard-col">
          <h5>{totalCurrent.toFixed(2)}</h5>
          <p>Current value</p>
        </div>
        <div className="dashboard-col">
          <h5 style={{ color: totalPnL >= 0 ? "green" : "red" }}>
            {totalPnL.toFixed(2)} ({totalPnLPercent >= 0 ? "+" : ""}{totalPnLPercent}%)
          </h5>
          <p>P&L</p>
        </div>
      </div>
      <VerticalGraph data={data} />
    </>
  );
};

export default Holdings;
