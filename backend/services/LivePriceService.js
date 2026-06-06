const { default: YF } = require("yahoo-finance2");
const yf = new YF({ suppressNotices: ["yahooSurvey"] });

const toYahooSymbol = (symbol) => {
  if (symbol.includes(".")) return symbol;
  return `${symbol}.NS`;
};

const getLivePrice = async (symbol) => {
  try {
    const ticker = toYahooSymbol(symbol);
    const quote = await yf.quote(ticker);
    return {
      symbol,
      ticker,
      price: quote.regularMarketPrice ?? null,
      change: quote.regularMarketChange ?? null,
      changePercent: quote.regularMarketChangePercent ?? null,
      open: quote.regularMarketOpen ?? null,
      high: quote.regularMarketDayHigh ?? null,
      low: quote.regularMarketDayLow ?? null,
      previousClose: quote.regularMarketPreviousClose ?? null,
      marketState: quote.marketState ?? null,
      lastUpdated: new Date().toISOString(),
    };
  } catch (err) {
    return { symbol, error: err.message, price: null };
  }
};

const getLivePrices = async (symbols) => {
  return Promise.all(symbols.map(getLivePrice));
};

module.exports = { getLivePrice, getLivePrices };
