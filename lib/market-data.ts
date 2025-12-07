// Simulated NIFTY50 market data - In production, replace with Yahoo Finance API or Alpha Vantage

export interface StockData {
  symbol: string
  name: string
  sector: string
  price: number
  change: number
  changePercent: number
  volume: number
  avgVolume: number
  high52w: number
  low52w: number
  marketCap: number
  pe: number
  beta: number
}

export interface SectorData {
  name: string
  symbol: string
  change: number
  changePercent: number
  relativeStrength: number
  volatility: number
  momentum: number
}

export interface MarketOverview {
  nifty50: {
    price: number
    change: number
    changePercent: number
    high: number
    low: number
    open: number
    prevClose: number
  }
  vix: {
    value: number
    change: number
    mean30d: number
  }
  dma20: number
  dma50: number
  sentiment: "Bullish" | "Bearish" | "Neutral"
  volatilityLevel: "Low" | "Medium" | "High" | "Extreme"
}

export interface CandleData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface BacktestResult {
  date: string
  strategyPnL: number
  benchmarkPnL: number
  signal: "Buy" | "Sell" | "Hold"
}

// Generate realistic NIFTY50 price history
export function generatePriceHistory(days = 180): CandleData[] {
  const data: CandleData[] = []
  let price = 22500
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)

    const volatility = 0.015
    const change = (Math.random() - 0.48) * volatility * price
    const open = price
    const close = price + change
    const high = Math.max(open, close) + Math.random() * price * 0.005
    const low = Math.min(open, close) - Math.random() * price * 0.005
    const volume = Math.floor(150000000 + Math.random() * 100000000)

    data.push({
      date: date.toISOString().split("T")[0],
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
    })

    price = close
  }

  return data
}

// Calculate moving averages
export function calculateSMA(data: CandleData[], period: number): number[] {
  const sma: number[] = []
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      sma.push(0)
    } else {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, d) => acc + d.close, 0)
      sma.push(Math.round((sum / period) * 100) / 100)
    }
  }
  return sma
}

// Generate sector data
export function generateSectorData(): SectorData[] {
  const sectors = [
    { name: "NIFTY IT", symbol: "NIFTYIT" },
    { name: "NIFTY Bank", symbol: "BANKNIFTY" },
    { name: "NIFTY Auto", symbol: "NIFTYAUTO" },
    { name: "NIFTY FMCG", symbol: "NIFTYFMCG" },
    { name: "NIFTY Energy", symbol: "NIFTYENERGY" },
    { name: "NIFTY Metal", symbol: "NIFTYMETAL" },
    { name: "NIFTY Pharma", symbol: "NIFTYPHARMA" },
    { name: "NIFTY Realty", symbol: "NIFTYREALTY" },
    { name: "NIFTY Infra", symbol: "NIFTYINFRA" },
    { name: "NIFTY PSU Bank", symbol: "NIFTYPSUBANK" },
  ]

  return sectors.map((sector) => ({
    ...sector,
    change: Math.round((Math.random() - 0.45) * 500 * 100) / 100,
    changePercent: Math.round((Math.random() - 0.45) * 4 * 100) / 100,
    relativeStrength: Math.round(Math.random() * 10 * 10) / 10,
    volatility: Math.round((10 + Math.random() * 25) * 10) / 10,
    momentum: Math.round((Math.random() - 0.5) * 200 * 100) / 100,
  }))
}

// NIFTY50 stocks data
export function generateNifty50Stocks(): StockData[] {
  const stocks = [
    { symbol: "RELIANCE", name: "Reliance Industries", sector: "Energy" },
    { symbol: "TCS", name: "Tata Consultancy Services", sector: "IT" },
    { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Banking" },
    { symbol: "INFY", name: "Infosys", sector: "IT" },
    { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Banking" },
    { symbol: "HINDUNILVR", name: "Hindustan Unilever", sector: "FMCG" },
    { symbol: "ITC", name: "ITC Limited", sector: "FMCG" },
    { symbol: "SBIN", name: "State Bank of India", sector: "Banking" },
    { symbol: "BHARTIARTL", name: "Bharti Airtel", sector: "Telecom" },
    { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", sector: "Banking" },
    { symbol: "LT", name: "Larsen & Toubro", sector: "Infrastructure" },
    { symbol: "AXISBANK", name: "Axis Bank", sector: "Banking" },
    { symbol: "ASIANPAINT", name: "Asian Paints", sector: "Consumer" },
    { symbol: "MARUTI", name: "Maruti Suzuki", sector: "Auto" },
    { symbol: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Pharma" },
    { symbol: "TITAN", name: "Titan Company", sector: "Consumer" },
    { symbol: "BAJFINANCE", name: "Bajaj Finance", sector: "Finance" },
    { symbol: "WIPRO", name: "Wipro", sector: "IT" },
    { symbol: "HCLTECH", name: "HCL Technologies", sector: "IT" },
    { symbol: "ULTRACEMCO", name: "UltraTech Cement", sector: "Materials" },
    { symbol: "POWERGRID", name: "Power Grid Corp", sector: "Utilities" },
    { symbol: "NTPC", name: "NTPC", sector: "Utilities" },
    { symbol: "ONGC", name: "ONGC", sector: "Energy" },
    { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Auto" },
    { symbol: "JSWSTEEL", name: "JSW Steel", sector: "Metal" },
    { symbol: "M&M", name: "Mahindra & Mahindra", sector: "Auto" },
    { symbol: "ADANIENT", name: "Adani Enterprises", sector: "Conglomerate" },
    { symbol: "TATASTEEL", name: "Tata Steel", sector: "Metal" },
    { symbol: "TECHM", name: "Tech Mahindra", sector: "IT" },
    { symbol: "INDUSINDBK", name: "IndusInd Bank", sector: "Banking" },
    { symbol: "NESTLEIND", name: "Nestle India", sector: "FMCG" },
    { symbol: "BAJAJFINSV", name: "Bajaj Finserv", sector: "Finance" },
    { symbol: "COALINDIA", name: "Coal India", sector: "Mining" },
    { symbol: "BPCL", name: "Bharat Petroleum", sector: "Energy" },
    { symbol: "GRASIM", name: "Grasim Industries", sector: "Materials" },
    { symbol: "DRREDDY", name: "Dr. Reddy's Labs", sector: "Pharma" },
    { symbol: "CIPLA", name: "Cipla", sector: "Pharma" },
    { symbol: "DIVISLAB", name: "Divi's Laboratories", sector: "Pharma" },
    { symbol: "BRITANNIA", name: "Britannia Industries", sector: "FMCG" },
    { symbol: "EICHERMOT", name: "Eicher Motors", sector: "Auto" },
    { symbol: "APOLLOHOSP", name: "Apollo Hospitals", sector: "Healthcare" },
    { symbol: "TATACONSUM", name: "Tata Consumer Products", sector: "FMCG" },
    { symbol: "SBILIFE", name: "SBI Life Insurance", sector: "Insurance" },
    { symbol: "HINDALCO", name: "Hindalco Industries", sector: "Metal" },
    { symbol: "HEROMOTOCO", name: "Hero MotoCorp", sector: "Auto" },
    { symbol: "ADANIPORTS", name: "Adani Ports", sector: "Infrastructure" },
    { symbol: "HDFCLIFE", name: "HDFC Life Insurance", sector: "Insurance" },
    { symbol: "BAJAJ-AUTO", name: "Bajaj Auto", sector: "Auto" },
    { symbol: "LTIM", name: "LTIMindtree", sector: "IT" },
    { symbol: "SHREECEM", name: "Shree Cement", sector: "Materials" },
  ]

  return stocks.map((stock) => {
    const basePrice = 500 + Math.random() * 4500
    const change = (Math.random() - 0.45) * basePrice * 0.04

    return {
      ...stock,
      price: Math.round(basePrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round((change / basePrice) * 100 * 100) / 100,
      volume: Math.floor(1000000 + Math.random() * 10000000),
      avgVolume: Math.floor(2000000 + Math.random() * 8000000),
      high52w: Math.round(basePrice * 1.3 * 100) / 100,
      low52w: Math.round(basePrice * 0.7 * 100) / 100,
      marketCap: Math.round(basePrice * (100 + Math.random() * 500) * 100) / 100,
      pe: Math.round((10 + Math.random() * 40) * 100) / 100,
      beta: Math.round((0.5 + Math.random() * 1.5) * 100) / 100,
    }
  })
}

// Calculate momentum score
export function calculateMomentumScore(stock: StockData): number {
  const priceChange7d = (stock.changePercent * 7) / 100
  const volumeRatio = stock.volume / stock.avgVolume
  return Math.round(priceChange7d * volumeRatio * 100 * 100) / 100
}

// Generate market overview
export function generateMarketOverview(): MarketOverview {
  const price = 22500 + (Math.random() - 0.5) * 500
  const change = (Math.random() - 0.45) * 200
  const vixValue = 12 + Math.random() * 15
  const vixMean = 14
  const dma20 = price - (Math.random() - 0.5) * 300
  const dma50 = price - (Math.random() - 0.5) * 500

  let sentiment: "Bullish" | "Bearish" | "Neutral" = "Neutral"
  if (price > dma20 && price > dma50 && vixValue < vixMean) {
    sentiment = "Bullish"
  } else if (price < dma20 && price < dma50 && vixValue > vixMean) {
    sentiment = "Bearish"
  }

  let volatilityLevel: "Low" | "Medium" | "High" | "Extreme" = "Medium"
  if (vixValue < 13) volatilityLevel = "Low"
  else if (vixValue < 18) volatilityLevel = "Medium"
  else if (vixValue < 25) volatilityLevel = "High"
  else volatilityLevel = "Extreme"

  return {
    nifty50: {
      price: Math.round(price * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round((change / price) * 100 * 100) / 100,
      high: Math.round((price + Math.random() * 100) * 100) / 100,
      low: Math.round((price - Math.random() * 100) * 100) / 100,
      open: Math.round((price - change + (Math.random() - 0.5) * 50) * 100) / 100,
      prevClose: Math.round((price - change) * 100) / 100,
    },
    vix: {
      value: Math.round(vixValue * 100) / 100,
      change: Math.round((Math.random() - 0.5) * 2 * 100) / 100,
      mean30d: vixMean,
    },
    dma20: Math.round(dma20 * 100) / 100,
    dma50: Math.round(dma50 * 100) / 100,
    sentiment,
    volatilityLevel,
  }
}

// Generate backtest results
export function generateBacktestResults(days = 180): BacktestResult[] {
  const results: BacktestResult[] = []
  let strategyPnL = 0
  let benchmarkPnL = 0
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)

    const dailyReturn = (Math.random() - 0.48) * 2
    const strategyReturn = dailyReturn * (0.8 + Math.random() * 0.6)

    strategyPnL += strategyReturn
    benchmarkPnL += dailyReturn

    let signal: "Buy" | "Sell" | "Hold" = "Hold"
    if (Math.random() > 0.7) signal = "Buy"
    else if (Math.random() < 0.2) signal = "Sell"

    results.push({
      date: date.toISOString().split("T")[0],
      strategyPnL: Math.round(strategyPnL * 100) / 100,
      benchmarkPnL: Math.round(benchmarkPnL * 100) / 100,
      signal,
    })
  }

  return results
}

// Calculate RSI
export function calculateRSI(data: CandleData[], period = 14): number[] {
  const rsi: number[] = []
  const gains: number[] = []
  const losses: number[] = []

  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close
    gains.push(change > 0 ? change : 0)
    losses.push(change < 0 ? Math.abs(change) : 0)
  }

  for (let i = 0; i < data.length; i++) {
    if (i < period) {
      rsi.push(50)
    } else {
      const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period
      const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
      rsi.push(Math.round((100 - 100 / (1 + rs)) * 100) / 100)
    }
  }

  return rsi
}

// Calculate MACD
export function calculateMACD(data: CandleData[]): { macd: number[]; signal: number[]; histogram: number[] } {
  const ema12 = calculateEMA(
    data.map((d) => d.close),
    12,
  )
  const ema26 = calculateEMA(
    data.map((d) => d.close),
    26,
  )
  const macd = ema12.map((v, i) => Math.round((v - ema26[i]) * 100) / 100)
  const signal = calculateEMA(macd, 9)
  const histogram = macd.map((v, i) => Math.round((v - signal[i]) * 100) / 100)

  return { macd, signal, histogram }
}

function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = []
  const multiplier = 2 / (period + 1)

  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      ema.push(data[i])
    } else {
      ema.push(Math.round(((data[i] - ema[i - 1]) * multiplier + ema[i - 1]) * 100) / 100)
    }
  }

  return ema
}
