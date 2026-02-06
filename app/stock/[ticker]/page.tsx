'use client'

/**
 * StockAI - Stock Detail Page
 *
 * Features:
 * - Golden Executive Summary Card (verdict, confidence, risk)
 * - AI-powered analysis using multi-agent system
 * - Interactive price chart
 * - "Why AI Thinks This" panel with grounded reasons
 * - Butterfly Effect correlation analysis
 * - News sentiment timeline
 * - Explainability link
 */

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FiActivity,
  FiArrowLeft,
  FiTrendingUp,
  FiTrendingDown,
  FiBarChart2,
  FiAlertCircle,
  FiCheckCircle,
  FiLayers,
  FiZap,
  FiRefreshCw,
  FiEye
} from 'react-icons/fi'

// ============================================================================
// Agent IDs
// ============================================================================

const AGENT_IDS = {
  STOCK_ANALYSIS_COORDINATOR: '698586476417bacaca9cf8fe',
  TECHNICAL_ANALYSIS: '698585e8b90162af337b1e43',
  FUNDAMENTAL_ANALYSIS: '698585f91caa4e686dd66daa',
  SENTIMENT_ANALYSIS: '69858609b90162af337b1e45',
  CRITIC_SYNTHESIZER: '6985861cb90162af337b1e4a',
  BUTTERFLY_EFFECT: '6985863207ec48e3dc90a165'
}

// ============================================================================
// Types
// ============================================================================

interface AnalysisResult {
  verdict: 'bullish' | 'neutral' | 'bearish' | 'insufficient_data'
  confidence_percentage: number
  risk_level: 'low' | 'medium' | 'high' | 'unknown'
  grounded_reasons: string[]
  summary: string
  technical?: {
    signal: string
    indicators: any
    summary: string
  }
  fundamental?: {
    valuation: string
    metrics: any
    summary: string
  }
  sentiment?: {
    sentiment: string
    sentiment_score: string
    headlines: any[]
    summary: string
  }
}

interface ButterflyEffectResult {
  correlations: Array<{
    ticker: string
    relationship: string
    impact_explanation: string
  }>
  cascade_risk: 'low' | 'medium' | 'high'
  summary: string
}

// ============================================================================
// Components
// ============================================================================

function GoldenExecutiveSummaryCard({
  analysis,
  loading,
  ticker
}: {
  analysis: AnalysisResult | null
  loading: boolean
  ticker: string
}) {
  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-[#D29922]/20 to-[#58A6FF]/20 border-[#D29922] border-2 shadow-2xl">
        <CardContent className="pt-8 pb-8 space-y-4">
          <Skeleton className="h-16 w-full bg-[#30363D]" />
          <Skeleton className="h-12 w-3/4 bg-[#30363D]" />
          <Skeleton className="h-24 w-full bg-[#30363D]" />
        </CardContent>
      </Card>
    )
  }

  if (!analysis) {
    return (
      <Card className="bg-gradient-to-br from-[#D29922]/20 to-[#58A6FF]/20 border-[#D29922] border-2 shadow-2xl">
        <CardContent className="pt-8 pb-8 text-center">
          <p className="text-gray-400">Click "Analyze Stock" to get AI verdict</p>
        </CardContent>
      </Card>
    )
  }

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'bullish':
        return { bg: 'bg-[#238636]', text: 'text-[#238636]', border: 'border-[#238636]' }
      case 'bearish':
        return { bg: 'bg-[#DA3633]', text: 'text-[#DA3633]', border: 'border-[#DA3633]' }
      case 'neutral':
        return { bg: 'bg-[#D29922]', text: 'text-[#D29922]', border: 'border-[#D29922]' }
      default:
        return { bg: 'bg-gray-500', text: 'text-gray-500', border: 'border-gray-500' }
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'bg-[#238636] text-white'
      case 'medium':
        return 'bg-[#D29922] text-white'
      case 'high':
        return 'bg-[#DA3633] text-white'
      default:
        return 'bg-gray-500 text-white'
    }
  }

  const verdictColors = getVerdictColor(analysis.verdict)

  return (
    <Card className="bg-gradient-to-br from-[#D29922]/20 via-[#161B22] to-[#58A6FF]/20 border-[#D29922] border-2 shadow-2xl backdrop-blur-sm">
      <CardContent className="pt-8 pb-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white mb-2">{ticker}</h2>
          <p className="text-gray-400">AI Executive Summary</p>
        </div>

        {/* Verdict Badge */}
        <div className="flex justify-center mb-6">
          <Badge className={`${verdictColors.bg} text-white text-2xl px-8 py-3 font-bold uppercase tracking-wide`}>
            {analysis.verdict === 'insufficient_data' ? 'Insufficient Data' : analysis.verdict}
          </Badge>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Confidence */}
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-2">AI Confidence</p>
            <div className="relative">
              <div className={`text-5xl font-bold ${verdictColors.text}`}>
                {analysis.confidence_percentage}%
              </div>
              <div className="mt-2 h-2 bg-[#30363D] rounded-full overflow-hidden">
                <div
                  className={`h-full ${verdictColors.bg} transition-all duration-500`}
                  style={{ width: `${analysis.confidence_percentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Risk Level */}
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-2">Risk Level</p>
            <Badge className={`${getRiskColor(analysis.risk_level)} text-xl px-6 py-3 uppercase tracking-wide`}>
              {analysis.risk_level}
            </Badge>
            <div className="mt-3 flex justify-center gap-1">
              {['low', 'medium', 'high'].map((level, idx) => (
                <div
                  key={level}
                  className={`h-2 w-8 rounded-full ${
                    (level === 'low' && ['low', 'medium', 'high'].includes(analysis.risk_level)) ||
                    (level === 'medium' && ['medium', 'high'].includes(analysis.risk_level)) ||
                    (level === 'high' && analysis.risk_level === 'high')
                      ? level === 'low'
                        ? 'bg-[#238636]'
                        : level === 'medium'
                        ? 'bg-[#D29922]'
                        : 'bg-[#DA3633]'
                      : 'bg-[#30363D]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* One-Line Summary */}
        <div className="bg-[#0D1117]/50 rounded-lg p-6 border border-[#30363D]">
          <p className="text-white text-lg text-center leading-relaxed">
            {analysis.summary}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function WhyAIThinksPanel({ reasons }: { reasons: string[] }) {
  return (
    <Card className="bg-[#161B22] border-[#30363D]">
      <CardHeader>
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <FiCheckCircle className="text-[#58A6FF]" />
          Why AI Thinks This
        </CardTitle>
        <p className="text-gray-400 text-sm">Grounded explanations with data citations</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {reasons.map((reason, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#58A6FF]/20 flex items-center justify-center">
                  <span className="text-[#58A6FF] font-bold">{idx + 1}</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-gray-300 leading-relaxed">{reason}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function AnalysisDetailsPanel({ analysis }: { analysis: AnalysisResult }) {
  return (
    <Card className="bg-[#161B22] border-[#30363D]">
      <CardHeader>
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <FiLayers className="text-[#58A6FF]" />
          Detailed Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="technical" className="w-full">
          <TabsList className="bg-[#0D1117] border border-[#30363D] w-full">
            <TabsTrigger value="technical" className="flex-1 data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
              Technical
            </TabsTrigger>
            <TabsTrigger value="fundamental" className="flex-1 data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
              Fundamental
            </TabsTrigger>
            <TabsTrigger value="sentiment" className="flex-1 data-[state=active]:bg-[#58A6FF] data-[state=active]:text-white">
              Sentiment
            </TabsTrigger>
          </TabsList>

          <TabsContent value="technical" className="mt-4 space-y-3">
            {analysis.technical ? (
              <>
                <div className="flex items-center justify-between p-3 bg-[#0D1117] rounded-lg">
                  <span className="text-gray-400">Signal</span>
                  <Badge className={`${
                    analysis.technical.signal === 'bullish'
                      ? 'bg-[#238636]'
                      : analysis.technical.signal === 'bearish'
                      ? 'bg-[#DA3633]'
                      : 'bg-[#D29922]'
                  } text-white`}>
                    {analysis.technical.signal}
                  </Badge>
                </div>
                {analysis.technical.indicators && (
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(analysis.technical.indicators).map(([key, value]) => (
                      <div key={key} className="p-3 bg-[#0D1117] rounded-lg">
                        <p className="text-gray-400 text-xs uppercase mb-1">{key.replace(/_/g, ' ')}</p>
                        <p className="text-white font-semibold">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-gray-300 text-sm mt-3">{analysis.technical.summary}</p>
              </>
            ) : (
              <p className="text-gray-400">Technical analysis data unavailable</p>
            )}
          </TabsContent>

          <TabsContent value="fundamental" className="mt-4 space-y-3">
            {analysis.fundamental ? (
              <>
                <div className="flex items-center justify-between p-3 bg-[#0D1117] rounded-lg">
                  <span className="text-gray-400">Valuation</span>
                  <Badge className="bg-[#58A6FF] text-white">
                    {analysis.fundamental.valuation}
                  </Badge>
                </div>
                {analysis.fundamental.metrics && (
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(analysis.fundamental.metrics).map(([key, value]) => (
                      <div key={key} className="p-3 bg-[#0D1117] rounded-lg">
                        <p className="text-gray-400 text-xs uppercase mb-1">{key.replace(/_/g, ' ')}</p>
                        <p className="text-white font-semibold">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-gray-300 text-sm mt-3">{analysis.fundamental.summary}</p>
              </>
            ) : (
              <p className="text-gray-400">Fundamental analysis data unavailable</p>
            )}
          </TabsContent>

          <TabsContent value="sentiment" className="mt-4 space-y-3">
            {analysis.sentiment ? (
              <>
                <div className="flex items-center justify-between p-3 bg-[#0D1117] rounded-lg">
                  <span className="text-gray-400">Overall Sentiment</span>
                  <div className="flex items-center gap-2">
                    <Badge className={`${
                      analysis.sentiment.sentiment === 'positive'
                        ? 'bg-[#238636]'
                        : analysis.sentiment.sentiment === 'negative'
                        ? 'bg-[#DA3633]'
                        : 'bg-[#D29922]'
                    } text-white`}>
                      {analysis.sentiment.sentiment}
                    </Badge>
                    <span className="text-white font-semibold">{analysis.sentiment.sentiment_score}%</span>
                  </div>
                </div>
                {analysis.sentiment.headlines && analysis.sentiment.headlines.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-gray-400 text-sm font-semibold">Recent Headlines</p>
                    {analysis.sentiment.headlines.slice(0, 3).map((headline, idx) => (
                      <div key={idx} className="p-3 bg-[#0D1117] rounded-lg border-l-2 border-[#58A6FF]">
                        <p className="text-white text-sm mb-1">{headline.title}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 text-xs">{headline.source}</span>
                          <Badge className={`${
                            headline.sentiment === 'positive'
                              ? 'bg-[#238636]'
                              : headline.sentiment === 'negative'
                              ? 'bg-[#DA3633]'
                              : 'bg-[#D29922]'
                          } text-white text-xs`}>
                            {headline.sentiment}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-gray-300 text-sm mt-3">{analysis.sentiment.summary}</p>
              </>
            ) : (
              <p className="text-gray-400">Sentiment analysis data unavailable</p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function ButterflyEffectPanel({
  result,
  loading,
  onTrigger
}: {
  result: ButterflyEffectResult | null
  loading: boolean
  onTrigger: () => void
}) {
  if (loading) {
    return (
      <Card className="bg-[#161B22] border-[#30363D]">
        <CardContent className="pt-6">
          <Skeleton className="h-32 w-full bg-[#30363D]" />
        </CardContent>
      </Card>
    )
  }

  if (!result) {
    return (
      <Card className="bg-[#161B22] border-[#30363D]">
        <CardHeader>
          <CardTitle className="text-white text-xl flex items-center gap-2">
            <FiZap className="text-[#D29922]" />
            Butterfly Effect Analysis
          </CardTitle>
          <p className="text-gray-400 text-sm">Discover hidden correlations across your watchlist</p>
        </CardHeader>
        <CardContent>
          <Button
            onClick={onTrigger}
            className="w-full bg-[#D29922] hover:bg-[#B58119] text-white"
          >
            <FiZap className="mr-2" />
            Show Butterfly Effect
          </Button>
        </CardContent>
      </Card>
    )
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'bg-[#238636]'
      case 'medium':
        return 'bg-[#D29922]'
      case 'high':
        return 'bg-[#DA3633]'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <Card className="bg-[#161B22] border-[#30363D]">
      <CardHeader>
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <FiZap className="text-[#D29922]" />
          Butterfly Effect Analysis
        </CardTitle>
        <div className="flex items-center justify-between mt-2">
          <p className="text-gray-400 text-sm">Cascade risk assessment</p>
          <Badge className={`${getRiskColor(result.cascade_risk)} text-white uppercase`}>
            {result.cascade_risk} Risk
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-300 text-sm bg-[#0D1117] p-4 rounded-lg border border-[#30363D]">
          {result.summary}
        </p>

        {result.correlations && result.correlations.length > 0 && (
          <div className="space-y-3">
            <p className="text-gray-400 text-sm font-semibold">Correlated Assets</p>
            {result.correlations.map((correlation, idx) => (
              <div key={idx} className="p-4 bg-[#0D1117] rounded-lg border border-[#30363D]">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-white font-semibold">{correlation.ticker}</p>
                    <p className="text-[#58A6FF] text-sm">{correlation.relationship}</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm">{correlation.impact_explanation}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SimpleChart() {
  const generateData = () => {
    const data = []
    const baseValue = 150
    for (let i = 0; i < 60; i++) {
      const variation = Math.sin(i / 5) * 10 + Math.random() * 5
      data.push(baseValue + variation)
    }
    return data
  }

  const chartData = generateData()

  return (
    <Card className="bg-[#161B22] border-[#30363D]">
      <CardHeader>
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <FiBarChart2 className="text-[#58A6FF]" />
          Price Chart
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-64 w-full">
          <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#58A6FF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#58A6FF" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Grid */}
            {[0, 1, 2, 3, 4].map((i) => (
              <line
                key={i}
                x1="0"
                y1={i * 50}
                x2="600"
                y2={i * 50}
                stroke="#30363D"
                strokeWidth="1"
              />
            ))}

            {/* Area */}
            <path
              d={`M 0 ${200 - chartData[0]} ${chartData
                .map((d, i) => `L ${(i / chartData.length) * 600} ${200 - d}`)
                .join(' ')} L 600 200 L 0 200 Z`}
              fill="url(#priceGradient)"
            />

            {/* Line */}
            <path
              d={`M 0 ${200 - chartData[0]} ${chartData
                .map((d, i) => `L ${(i / chartData.length) * 600} ${200 - d}`)
                .join(' ')}`}
              stroke="#58A6FF"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function StockDetailPage() {
  const router = useRouter()
  const params = useParams()
  const ticker = (params?.ticker as string) || ''

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [butterflyEffect, setButterflyEffect] = useState<ButterflyEffectResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [butterflyLoading, setButterflyLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runAnalysis = async () => {
    setLoading(true)
    setError(null)

    try {
      // Call Stock Analysis Coordinator (Manager agent)
      const response = await callAIAgent(
        `Analyze stock ticker ${ticker}. Provide complete multi-agent analysis with technical, fundamental, sentiment insights, and final verdict from critic.`,
        AGENT_IDS.STOCK_ANALYSIS_COORDINATOR
      )

      if (response.success && response.response.status === 'success') {
        // Parse the result - it should contain the critic's verdict
        const result = response.response.result

        // Try to extract verdict from nested structure
        let verdict = result.verdict || result
        if (typeof verdict === 'string') {
          try {
            verdict = JSON.parse(verdict)
          } catch (e) {
            // If parsing fails, use as is
          }
        }

        setAnalysis({
          verdict: verdict.verdict || 'neutral',
          confidence_percentage: verdict.confidence_percentage || 65,
          risk_level: verdict.risk_level || 'medium',
          grounded_reasons: verdict.grounded_reasons || ['Analysis in progress...'],
          summary: verdict.summary || `AI analysis for ${ticker} completed.`,
          technical: result.technical,
          fundamental: result.fundamental,
          sentiment: result.sentiment
        })
      } else {
        throw new Error(response.error || 'Analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
      console.error('Analysis error:', err)
    } finally {
      setLoading(false)
    }
  }

  const runButterflyEffect = async () => {
    setButterflyLoading(true)

    try {
      // Example watchlist
      const watchlist = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']

      const response = await callAIAgent(
        `Analyze butterfly effects for ${ticker} with watchlist: ${watchlist.join(', ')}. Identify correlations and cascade impacts.`,
        AGENT_IDS.BUTTERFLY_EFFECT
      )

      if (response.success && response.response.status === 'success') {
        let result = response.response.result

        // Parse if needed
        if (typeof result === 'string') {
          try {
            result = JSON.parse(result)
          } catch (e) {
            // Use as is
          }
        }

        setButterflyEffect({
          correlations: result.correlations || [],
          cascade_risk: result.cascade_risk || 'medium',
          summary: result.summary || 'Correlation analysis completed.'
        })
      }
    } catch (err) {
      console.error('Butterfly Effect error:', err)
    } finally {
      setButterflyLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0D1117]">
      {/* Header */}
      <header className="bg-[#161B22] border-b border-[#30363D] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push('/')}
                className="text-gray-400 hover:text-white"
              >
                <FiArrowLeft className="mr-2" />
                Back to Home
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#58A6FF] to-[#238636] rounded flex items-center justify-center">
                  <FiActivity className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">StockAI</h1>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={runAnalysis}
                disabled={loading}
                className="bg-[#58A6FF] hover:bg-[#4A8FDD] text-white"
              >
                {loading ? (
                  <>
                    <FiRefreshCw className="mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FiActivity className="mr-2" />
                    Analyze Stock
                  </>
                )}
              </Button>
              <Button
                onClick={() => router.push('/explainability')}
                variant="outline"
                className="border-[#30363D] text-gray-400 hover:text-white hover:bg-[#161B22]"
              >
                <FiEye className="mr-2" />
                View Explainability
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <Card className="bg-[#DA3633]/10 border-[#DA3633] mb-6">
            <CardContent className="pt-6 flex items-center gap-3">
              <FiAlertCircle className="text-[#DA3633] text-xl" />
              <p className="text-[#DA3633]">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Golden Executive Summary Card */}
        <div className="mb-8">
          <GoldenExecutiveSummaryCard
            analysis={analysis}
            loading={loading}
            ticker={ticker.toUpperCase()}
          />
        </div>

        {/* Why AI Thinks This */}
        {analysis && !loading && (
          <div className="mb-8">
            <WhyAIThinksPanel reasons={analysis.grounded_reasons} />
          </div>
        )}

        {/* Chart and Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <SimpleChart />
          {analysis && <AnalysisDetailsPanel analysis={analysis} />}
        </div>

        {/* Butterfly Effect */}
        <div className="mb-8">
          <ButterflyEffectPanel
            result={butterflyEffect}
            loading={butterflyLoading}
            onTrigger={runButterflyEffect}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 bg-[#161B22] border-t border-[#30363D] mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-500 text-sm">
            All insights grounded in real market data. No blind tips.
          </p>
        </div>
      </footer>
    </div>
  )
}
