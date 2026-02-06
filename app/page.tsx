'use client'

/**
 * StockAI - Premium Homepage
 *
 * Sections:
 * 1. Hero Area - "Understand Stocks. Don't Guess."
 * 2. Live Market Overview - Top gainers/losers, market mood
 * 3. Interactive Stock Market Graph - S&P 500, NASDAQ, NIFTY 50
 * 4. Why AI Matters - Three key benefits
 * 5. How StockAI Thinks - Visual agent flow
 * 6. Featured Companies - Real stocks with AI verdicts
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiSearch,
  FiAlertCircle,
  FiBarChart2,
  FiZap,
  FiLayers,
  FiShield,
  FiEye,
  FiArrowRight,
  FiCheckCircle
} from 'react-icons/fi'

// ============================================================================
// Types
// ============================================================================

interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  logo?: string
}

interface FeaturedStock extends Stock {
  verdict: 'bullish' | 'neutral' | 'bearish'
  confidence: number
}

// ============================================================================
// Mock Data (Real stocks - will be replaced by database)
// ============================================================================

const topGainers: Stock[] = [
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.28, change: 45.30, changePercent: 5.45 },
  { symbol: 'TSLA', name: 'Tesla', price: 248.50, change: 12.40, changePercent: 5.25 },
  { symbol: 'AMD', name: 'AMD', price: 165.80, change: 7.20, changePercent: 4.54 }
]

const topLosers: Stock[] = [
  { symbol: 'AAPL', name: 'Apple', price: 178.25, change: -8.45, changePercent: -4.53 },
  { symbol: 'META', name: 'Meta', price: 485.20, change: -18.60, changePercent: -3.69 },
  { symbol: 'MSFT', name: 'Microsoft', price: 408.15, change: -12.30, changePercent: -2.92 }
]

const featuredStocks: FeaturedStock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.25, change: -8.45, changePercent: -4.53, verdict: 'neutral', confidence: 68 },
  { symbol: 'MSFT', name: 'Microsoft', price: 408.15, change: -12.30, changePercent: -2.92, verdict: 'bullish', confidence: 75 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.28, change: 45.30, changePercent: 5.45, verdict: 'bullish', confidence: 82 },
  { symbol: 'TSLA', name: 'Tesla', price: 248.50, change: 12.40, changePercent: 5.25, verdict: 'bullish', confidence: 71 },
  { symbol: 'AMZN', name: 'Amazon', price: 175.90, change: 2.80, changePercent: 1.62, verdict: 'neutral', confidence: 65 },
  { symbol: 'GOOGL', name: 'Google', price: 140.35, change: -1.25, changePercent: -0.88, verdict: 'bullish', confidence: 78 },
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', price: 2845.50, change: 32.10, changePercent: 1.14, verdict: 'bullish', confidence: 73 },
  { symbol: 'TCS.NS', name: 'Tata Consultancy', price: 3890.20, change: -15.40, changePercent: -0.39, verdict: 'neutral', confidence: 70 },
  { symbol: 'INFY.NS', name: 'Infosys', price: 1542.75, change: 8.90, changePercent: 0.58, verdict: 'bullish', confidence: 76 }
]

// Mock chart data
const generateChartData = (days: number) => {
  const data = []
  const baseValue = 4500
  for (let i = 0; i < days; i++) {
    const variation = Math.sin(i / 5) * 200 + Math.random() * 100
    data.push({
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
      value: baseValue + variation
    })
  }
  return data
}

// ============================================================================
// Components
// ============================================================================

function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#58A6FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#238636" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        <path
          d="M 0 200 Q 250 100, 500 150 T 1000 200 T 1500 150"
          stroke="url(#lineGradient)"
          strokeWidth="2"
          fill="none"
          className="animate-pulse"
        />
        <path
          d="M 0 250 Q 300 150, 600 200 T 1200 250 T 1800 200"
          stroke="url(#lineGradient)"
          strokeWidth="2"
          fill="none"
          className="animate-pulse"
          style={{ animationDelay: '1s' }}
        />
      </svg>
    </div>
  )
}

function HeroSection({ onAnalyzeClick, onMarketClick }: { onAnalyzeClick: () => void, onMarketClick: () => void }) {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#0D1117] via-[#161B22] to-[#0D1117]">
      <AnimatedBackground />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Logo */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-[#58A6FF] to-[#238636] rounded-lg flex items-center justify-center">
            <FiActivity className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">StockAI</h1>
        </div>

        {/* Main Headline */}
        <h2 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Understand Stocks.
          <br />
          <span className="text-[#58A6FF]">Don't Guess.</span>
        </h2>

        {/* Subtext */}
        <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto">
          AI-powered analysis with explanations you can trust.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            onClick={onAnalyzeClick}
            className="bg-[#58A6FF] hover:bg-[#4A8FDD] text-white px-8 py-6 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            <FiSearch className="mr-2 h-5 w-5" />
            Analyze a Stock
          </Button>
          <Button
            onClick={onMarketClick}
            variant="outline"
            className="border-[#30363D] text-white hover:bg-[#161B22] px-8 py-6 text-lg font-semibold rounded-lg"
          >
            <FiBarChart2 className="mr-2 h-5 w-5" />
            View Market Today
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 flex flex-wrap justify-center gap-8 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-[#238636]" />
            <span>Multi-Agent AI System</span>
          </div>
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-[#238636]" />
            <span>Real-Time Market Data</span>
          </div>
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-[#238636]" />
            <span>Grounded Explanations</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function LiveMarketOverview() {
  const [marketMood, setMarketMood] = useState<'fear' | 'neutral' | 'optimistic'>('optimistic')

  return (
    <section className="py-16 bg-[#0D1117]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white mb-3">Live Market Overview</h3>
          <p className="text-gray-400">Real-time data proving AI intelligence</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Market Mood */}
          <Card className="bg-[#161B22] border-[#30363D] overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <FiActivity className="text-[#58A6FF]" />
                Market Mood
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Badge
                    className={`text-lg px-4 py-2 ${
                      marketMood === 'optimistic'
                        ? 'bg-[#238636] text-white'
                        : marketMood === 'neutral'
                        ? 'bg-[#D29922] text-white'
                        : 'bg-[#DA3633] text-white'
                    }`}
                  >
                    {marketMood === 'optimistic' ? 'Optimistic' : marketMood === 'neutral' ? 'Neutral' : 'Fear'}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">+1.24%</p>
                  <p className="text-sm text-gray-400">Overall sentiment</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Gainers */}
          <Card className="bg-[#161B22] border-[#30363D]">
            <CardHeader className="pb-3">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <FiTrendingUp className="text-[#238636]" />
                Top Gainers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topGainers.map((stock) => (
                <div key={stock.symbol} className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">{stock.symbol}</p>
                    <p className="text-xs text-gray-400">{stock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">${stock.price.toFixed(2)}</p>
                    <p className="text-[#238636] text-sm font-semibold">
                      +{stock.changePercent.toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Top Losers */}
          <Card className="bg-[#161B22] border-[#30363D]">
            <CardHeader className="pb-3">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <FiTrendingDown className="text-[#DA3633]" />
                Top Losers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topLosers.map((stock) => (
                <div key={stock.symbol} className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">{stock.symbol}</p>
                    <p className="text-xs text-gray-400">{stock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">${stock.price.toFixed(2)}</p>
                    <p className="text-[#DA3633] text-sm font-semibold">
                      {stock.changePercent.toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

function InteractiveChart() {
  const [selectedIndex, setSelectedIndex] = useState<'sp500' | 'nasdaq' | 'nifty50'>('sp500')
  const [timeRange, setTimeRange] = useState<'1D' | '1W' | '1M' | '1Y'>('1W')

  const chartData = generateChartData(timeRange === '1D' ? 7 : timeRange === '1W' ? 30 : timeRange === '1M' ? 90 : 365)

  return (
    <section className="py-16 bg-[#161B22]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white mb-3">Interactive Market Trends</h3>
          <p className="text-gray-400">Real-time monitoring of global indices</p>
        </div>

        <Card className="bg-[#0D1117] border-[#30363D]">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              {/* Index Selector */}
              <Tabs value={selectedIndex} onValueChange={(v) => setSelectedIndex(v as any)} className="w-full sm:w-auto">
                <TabsList className="bg-[#161B22] border border-[#30363D]">
                  <TabsTrigger value="sp500" className="data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
                    S&P 500
                  </TabsTrigger>
                  <TabsTrigger value="nasdaq" className="data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
                    NASDAQ
                  </TabsTrigger>
                  <TabsTrigger value="nifty50" className="data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
                    NIFTY 50
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Time Range Selector */}
              <div className="flex gap-2">
                {(['1D', '1W', '1M', '1Y'] as const).map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                    className={
                      timeRange === range
                        ? 'bg-[#58A6FF] text-white'
                        : 'border-[#30363D] text-gray-400 hover:text-white hover:bg-[#161B22]'
                    }
                  >
                    {range}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Simple SVG Chart */}
            <div className="relative h-80 w-full">
              <svg className="w-full h-full" viewBox="0 0 1000 300" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#58A6FF" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#58A6FF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line
                    key={i}
                    x1="0"
                    y1={i * 75}
                    x2="1000"
                    y2={i * 75}
                    stroke="#30363D"
                    strokeWidth="1"
                  />
                ))}

                {/* Chart area */}
                <path
                  d={`M 0 ${300 - ((chartData[0].value - 4200) / 10)} ${chartData
                    .map((d, i) => `L ${(i / chartData.length) * 1000} ${300 - ((d.value - 4200) / 10)}`)
                    .join(' ')} L 1000 300 L 0 300 Z`}
                  fill="url(#chartGradient)"
                />

                {/* Chart line */}
                <path
                  d={`M 0 ${300 - ((chartData[0].value - 4200) / 10)} ${chartData
                    .map((d, i) => `L ${(i / chartData.length) * 1000} ${300 - ((d.value - 4200) / 10)}`)
                    .join(' ')}`}
                  stroke="#58A6FF"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </div>

            <p className="text-center text-gray-400 mt-6 italic">
              "AI monitors trend strength and volatility in real time."
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

function WhyAIMatters() {
  const benefits = [
    {
      icon: FiBarChart2,
      title: 'Too Much Data',
      description: 'Markets move faster than humans can process.',
      color: '#58A6FF'
    },
    {
      icon: FiShield,
      title: 'Emotions Kill Returns',
      description: 'AI stays objective when humans panic.',
      color: '#238636'
    },
    {
      icon: FiEye,
      title: 'Hidden Signals',
      description: "AI detects patterns and correlations you can't see.",
      color: '#D29922'
    }
  ]

  return (
    <section className="py-16 bg-[#0D1117]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white mb-3">Why AI Matters in Investing</h3>
          <p className="text-gray-400">Three critical advantages of algorithmic intelligence</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {benefits.map((benefit, idx) => (
            <Card
              key={idx}
              className="bg-[#161B22] border-[#30363D] hover:border-[#58A6FF] transition-all hover:shadow-lg hover:shadow-[#58A6FF]/20"
            >
              <CardContent className="pt-8 text-center">
                <div
                  className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${benefit.color}20` }}
                >
                  <benefit.icon className="w-8 h-8" style={{ color: benefit.color }} />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">{benefit.title}</h4>
                <p className="text-gray-400">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowStockAIThinks() {
  return (
    <section className="py-16 bg-[#161B22]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white mb-3">How StockAI Thinks</h3>
          <p className="text-gray-400">Multi-agent architecture with critic validation</p>
        </div>

        {/* Flow Diagram */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-8">
          <FlowNode icon={FiBarChart2} label="Market Data" color="#58A6FF" />
          <FlowArrow />
          <FlowNode icon={FiLayers} label="AI Agents" color="#238636" />
          <FlowArrow />
          <FlowNode icon={FiShield} label="Critic Agent" color="#D29922" />
          <FlowArrow />
          <FlowNode icon={FiCheckCircle} label="Clear Verdict" color="#58A6FF" />
          <FlowArrow />
          <FlowNode icon={FiZap} label="You" color="#238636" />
        </div>

        <Card className="bg-[#0D1117] border-[#30363D] max-w-2xl mx-auto">
          <CardContent className="pt-6 text-center">
            <p className="text-lg text-gray-300">
              "Every insight is grounded in <span className="text-[#58A6FF] font-semibold">real market data</span>.
              No blind tips."
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

function FlowNode({ icon: Icon, label, color }: { icon: any, label: string, color: string }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="w-20 h-20 rounded-lg flex items-center justify-center mb-2 shadow-lg"
        style={{ backgroundColor: `${color}20`, borderColor: color, borderWidth: '2px' }}
      >
        <Icon className="w-10 h-10" style={{ color }} />
      </div>
      <p className="text-white font-semibold text-sm">{label}</p>
    </div>
  )
}

function FlowArrow() {
  return (
    <div className="hidden md:block">
      <FiArrowRight className="w-8 h-8 text-[#30363D]" />
    </div>
  )
}

function FeaturedCompanies({ onStockClick }: { onStockClick: (symbol: string) => void }) {
  return (
    <section className="py-16 bg-[#0D1117]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white mb-3">Featured Real Companies</h3>
          <p className="text-gray-400">Live AI verdicts on global market leaders</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredStocks.map((stock) => (
            <Card
              key={stock.symbol}
              className="bg-[#161B22] border-[#30363D] hover:border-[#58A6FF] transition-all cursor-pointer group"
              onClick={() => onStockClick(stock.symbol)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-white text-lg mb-1">{stock.symbol}</CardTitle>
                    <p className="text-sm text-gray-400">{stock.name}</p>
                  </div>
                  <Badge
                    className={`${
                      stock.verdict === 'bullish'
                        ? 'bg-[#238636] text-white'
                        : stock.verdict === 'bearish'
                        ? 'bg-[#DA3633] text-white'
                        : 'bg-[#D29922] text-white'
                    }`}
                  >
                    {stock.verdict === 'bullish' ? 'Bullish' : stock.verdict === 'bearish' ? 'Bearish' : 'Neutral'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <p className="text-2xl font-bold text-white">${stock.price.toFixed(2)}</p>
                    <p
                      className={`text-sm font-semibold ${
                        stock.changePercent >= 0 ? 'text-[#238636]' : 'text-[#DA3633]'
                      }`}
                    >
                      {stock.changePercent >= 0 ? '+' : ''}
                      {stock.changePercent.toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 mb-1">AI Confidence</p>
                    <p className="text-lg font-bold text-[#58A6FF]">{stock.confidence}%</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full border-[#30363D] text-gray-300 group-hover:bg-[#58A6FF] group-hover:text-white group-hover:border-[#58A6FF] transition-all"
                >
                  View Analysis
                  <FiArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function HomePage() {
  const router = useRouter()
  const [searchTicker, setSearchTicker] = useState('')
  const [showSearchModal, setShowSearchModal] = useState(false)

  const handleAnalyzeClick = () => {
    setShowSearchModal(true)
  }

  const handleMarketClick = () => {
    const marketSection = document.getElementById('market-overview')
    marketSection?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleStockClick = (symbol: string) => {
    router.push(`/stock/${symbol}`)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTicker.trim()) {
      router.push(`/stock/${searchTicker.toUpperCase()}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#0D1117]">
      {/* Hero Section */}
      <HeroSection onAnalyzeClick={handleAnalyzeClick} onMarketClick={handleMarketClick} />

      {/* Live Market Overview */}
      <div id="market-overview">
        <LiveMarketOverview />
      </div>

      {/* Interactive Chart */}
      <InteractiveChart />

      {/* Why AI Matters */}
      <WhyAIMatters />

      {/* How StockAI Thinks */}
      <HowStockAIThinks />

      {/* Featured Companies */}
      <FeaturedCompanies onStockClick={handleStockClick} />

      {/* Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <Card className="bg-[#161B22] border-[#30363D] max-w-md w-full">
            <CardHeader>
              <CardTitle className="text-white text-xl">Analyze a Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <Input
                    placeholder="Enter stock ticker (e.g., AAPL, TSLA)"
                    value={searchTicker}
                    onChange={(e) => setSearchTicker(e.target.value.toUpperCase())}
                    className="bg-[#0D1117] border-[#30363D] text-white placeholder:text-gray-500"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    className="flex-1 bg-[#58A6FF] hover:bg-[#4A8FDD] text-white"
                  >
                    Analyze
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowSearchModal(false)}
                    className="border-[#30363D] text-gray-400 hover:text-white hover:bg-[#0D1117]"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <footer className="py-12 bg-[#161B22] border-t border-[#30363D]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-[#58A6FF] to-[#238636] rounded flex items-center justify-center">
              <FiActivity className="w-5 h-5 text-white" />
            </div>
            <p className="text-xl font-bold text-white">StockAI</p>
          </div>
          <p className="text-gray-400 text-sm">
            Multi-agent AI platform for intelligent stock analysis
          </p>
          <p className="text-gray-500 text-xs mt-4">
            Built with Next.js, TypeScript, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  )
}
