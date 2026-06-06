const express = require("express");
const router = express.Router();
const { getLivePrice, getLivePrices } = require("../services/LivePriceService");
const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");

router.get("/:symbol", async (req, res) => {
  const data = await getLivePrice(req.params.symbol.toUpperCase());
  if (data.error) return res.status(502).json(data);
  res.json(data);
});

router.post("/batch", async (req, res) => {
  const { symbols } = req.body;
  if (!symbols || !Array.isArray(symbols) || symbols.length === 0)
    return res.status(400).json({ error: "Provide { symbols: [...] }" });
  const data = await getLivePrices(symbols.map((s) => s.toUpperCase()));
  res.json(data);
});

router.get("/holdings/live", async (req, res) => {
  try {
    const holdings = await HoldingsModel.find({});
    if (!holdings.length) return res.json([]);
    const symbols = [...new Set(holdings.map((h) => h.name.toUpperCase()))];
    const livePrices = await getLivePrices(symbols);
    const priceMap = {};
    livePrices.forEach((q) => { priceMap[q.symbol] = q; });
    const enriched = holdings.map((holding) => {
      const live = priceMap[holding.name.toUpperCase()] || {};
      const livePrice = live.price ?? holding.price;
      const currentValue = livePrice * holding.qty;
      const investedValue = holding.avg * holding.qty;
      const pnl = currentValue - investedValue;
      const pnlPercent = ((pnl / investedValue) * 100).toFixed(2);
      return {
        ...holding.toObject(),
        livePrice,
        liveChange: live.change ?? null,
        liveChangePercent: live.changePercent ?? null,
        currentValue: +currentValue.toFixed(2),
        investedValue: +investedValue.toFixed(2),
        pnl: +pnl.toFixed(2),
        pnlPercent: +pnlPercent,
        isLoss: pnl < 0,
        marketState: live.marketState ?? null,
        lastUpdated: live.lastUpdated ?? null,
      };
    });
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/positions/live", async (req, res) => {
  try {
    const positions = await PositionsModel.find({});
    if (!positions.length) return res.json([]);
    const symbols = [...new Set(positions.map((p) => p.name.toUpperCase()))];
    const livePrices = await getLivePrices(symbols);
    const priceMap = {};
    livePrices.forEach((q) => { priceMap[q.symbol] = q; });
    const enriched = positions.map((position) => {
      const live = priceMap[position.name.toUpperCase()] || {};
      const livePrice = live.price ?? position.price;
      const pnl = (livePrice - position.avg) * position.qty;
      const pnlPercent = (((livePrice - position.avg) / position.avg) * 100).toFixed(2);
      return {
        ...position.toObject(),
        livePrice,
        liveChange: live.change ?? null,
        liveChangePercent: live.changePercent ?? null,
        pnl: +pnl.toFixed(2),
        pnlPercent: +pnlPercent,
        isLoss: pnl < 0,
        marketState: live.marketState ?? null,
        lastUpdated: live.lastUpdated ?? null,
      };
    });
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
