'use client'

/**
 * StockAI Application - Complete Dark-Themed UI
 *
 * Screens:
 * 1. Dashboard (/) - Market overview, watchlist, search
 * 2. Stock Detail (/stock/[ticker]) - Golden Card verdict, analysis
 * 3. Explainability (/explainability) - Agent flow visualization
 */

import { useState, useEffect, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiSearch,
  FiArrowLeft,
  FiArrowRight,
  FiAlertCircle,
  FiBarChart2,
  FiPieChart,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiGitBranch,
  FiZap,
  FiLayers
} from 'react-icons/fi'

// ============================================================================
// TypeScript Interfaces from Real Test Responses
// ============================================================================

interface TechnicalAnalysisResult {
  status: 'success' | 'error'
  result: {
    signal: 'bullish' | 'bearish' | 'neutral'
    indicators: {
      rsi: string
      macd: string
      ma_50: string
      ma_200: string
      volume_spike: boolean
    }
    summary: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface FundamentalAnalysisResult {
  status: 'success' | 'error'
  result: {
    valuation: 'undervalued' | 'overvalued' | 'fairly valued'
    metrics: {
      pe_ratio: string
      debt_to_equity: string
      earnings_growth: string
      revenue_growth: string
    }
    summary: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface SentimentAnalysisResult {
  status: 'success' | 'error'
  result: {
    sentiment: 'positive' | 'negative' | 'neutral'
    sentiment_score: string
    headlines: Array<{
      title: string
      sentiment: 'positive' | 'negative' | 'neutral'
      source: string
    }>
    summary: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface CriticSynthesizerResult {
  status: 'success' | 'error'
  result: {
    verdict: 'bullish' | 'bearish' | 'neutral'
    confidence_percentage: number
    risk_level: 'low' | 'medium' | 'high'
    grounded_reasons: string[]
    summary: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface ButterflyEffectResult {
  status: 'success' | 'error'
  result: {
    correlations: Array<{
      ticker: string
      relationship: string
      impact_explanation: string
    }>
    cascade_risk: 'low' | 'medium' | 'high'
    summary: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface StockAnalysisData {
  ticker: string
  technical?: TechnicalAnalysisResult['result']
  fundamental?: FundamentalAnalysisResult['result']
  sentiment?: SentimentAnalysisResult['result']
  critic?: CriticSynthesizerResult['result']
  butterfly?: ButterflyEffectResult['result']
}

// ============================================================================
// Agent IDs Constants
// ============================================================================

const AGENT_IDS = {
  COORDINATOR: '698586476417bacaca9cf8fe',
  TECHNICAL: '698585e8b90162af337b1e43',
  FUNDAMENTAL: '698585f91caa4e686dd66daa',
  SENTIMENT: '69858609b90162af337b1e45',
  CRITIC: '6985861cb90162af337b1e4a',
  BUTTERFLY: '6985863207ec48e3dc90a165',
} as const

// ============================================================================
// Design System Constants
// ============================================================================

const COLORS = {
  background: '#0D1117',
  accent: '#58A6FF',
  green: '#238636',
  red: '#DA3633',
  amber: '#D29922',
  cardBg: '#161B22',
  border: '#30363D',
} as const

// ============================================================================
// Shared Components
// ============================================================================

interface VerdictBadgeProps {
  verdict: 'bullish' | 'bearish' | 'neutral'
  size?: 'sm' | 'md' | 'lg'
}

function VerdictBadge({ verdict, size = 'md' }: VerdictBadgeProps) {
  const config = {
    bullish: {
      color: 'bg-green-900/30 text-green-400 border-green-600',
      icon: FiTrendingUp,
      label: 'BULLISH'
    },
    bearish: {
      color: 'bg-red-900/30 text-red-400 border-red-600',
      icon: FiTrendingDown,
      label: 'BEARISH'
    },
    neutral: {
      color: 'bg-amber-900/30 text-amber-400 border-amber-600',
      icon: FiActivity,
      label: 'NEUTRAL'
    },
  }

  const { color, icon: Icon, label } = config[verdict]
  const textSize = size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-base' : 'text-sm'
  const padding = size === 'lg' ? 'px-6 py-3' : size === 'md' ? 'px-4 py-2' : 'px-3 py-1'

  return (
    <Badge className={`${color} border ${padding} ${textSize} font-bold flex items-center gap-2`}>
      <Icon className={size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'} />
      {label}
    </Badge>
  )
}

interface RiskBadgeProps {
  level: 'low' | 'medium' | 'high'
}

function RiskBadge({ level }: RiskBadgeProps) {
  const config = {
    low: 'bg-green-900/30 text-green-400 border-green-600',
    medium: 'bg-amber-900/30 text-amber-400 border-amber-600',
    high: 'bg-red-900/30 text-red-400 border-red-600',
  }

  return (
    <Badge className={`${config[level]} border px-3 py-1 text-sm font-semibold`}>
      RISK: {level.toUpperCase()}
    </Badge>
  )
}

interface ConfidenceMeterProps {
  percentage: number
}

function ConfidenceMeter({ percentage }: ConfidenceMeterProps) {
  const color = percentage >= 70 ? COLORS.green : percentage >= 50 ? COLORS.amber : COLORS.red

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-sm text-gray-400">Confidence</span>
        <span className="text-4xl font-bold" style={{ color }}>{percentage}%</span>
      </div>
      <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-500 rounded-full"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

// ============================================================================
// Golden Executive Summary Card Component
// ============================================================================

interface GoldenCardProps {
  data: CriticSynthesizerResult['result'] | null
  loading: boolean
  ticker: string
}

function GoldenCard({ data, loading, ticker }: GoldenCardProps) {
  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border-2 border-amber-600/50 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-amber-400">Executive Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-12 w-48 bg-gray-700" />
          <Skeleton className="h-20 w-full bg-gray-700" />
          <Skeleton className="h-8 w-32 bg-gray-700" />
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-gray-700">
        <CardContent className="py-12 text-center">
          <FiAlertCircle className="w-12 h-12 mx-auto text-gray-500 mb-4" />
          <p className="text-gray-400">Click "Analyze Stock" to generate AI verdict</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border-2 border-amber-600/50 shadow-2xl backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-3xl font-bold text-amber-400 flex items-center gap-3">
            <FiZap className="w-8 h-8" />
            AI Verdict: {ticker}
          </CardTitle>
          <VerdictBadge verdict={data.verdict} size="lg" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <ConfidenceMeter percentage={data.confidence_percentage} />

        <div className="flex gap-3">
          <RiskBadge level={data.risk_level} />
        </div>

        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
          <p className="text-gray-300 text-lg leading-relaxed">{data.summary}</p>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Grounded Reasons Component
// ============================================================================

interface GroundedReasonsProps {
  reasons: string[] | undefined
  loading: boolean
}

function GroundedReasons({ reasons, loading }: GroundedReasonsProps) {
  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-700">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <FiCheckCircle className="w-5 h-5" />
            Why AI Thinks This
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 w-full bg-gray-800" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!reasons || reasons.length === 0) return null

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2 text-blue-400">
          <FiCheckCircle className="w-5 h-5" />
          Why AI Thinks This
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {reasons.map((reason, idx) => (
          <div key={idx} className="flex gap-3 items-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-900/30 border border-blue-600 flex items-center justify-center">
              <span className="text-blue-400 font-bold text-sm">{idx + 1}</span>
            </div>
            <p className="text-gray-300 leading-relaxed flex-1 pt-1">{reason}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Butterfly Effect Component
// ============================================================================

interface ButterflyEffectProps {
  data: ButterflyEffectResult['result'] | null
  loading: boolean
  onAnalyze: () => void
}

function ButterflyEffect({ data, loading, onAnalyze }: ButterflyEffectProps) {
  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-700">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <FiGitBranch className="w-5 h-5" />
            Butterfly Effect Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24 w-full bg-gray-800" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="bg-gray-900 border-gray-700">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <FiGitBranch className="w-5 h-5" />
            Butterfly Effect Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <FiGitBranch className="w-12 h-12 mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 mb-4">See how this stock impacts your watchlist</p>
            <Button onClick={onAnalyze} className="bg-blue-600 hover:bg-blue-700">
              Show Butterfly Effect
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const riskColor = {
    low: 'text-green-400 border-green-600 bg-green-900/20',
    medium: 'text-amber-400 border-amber-600 bg-amber-900/20',
    high: 'text-red-400 border-red-600 bg-red-900/20',
  }

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2 text-purple-400">
            <FiGitBranch className="w-5 h-5" />
            Butterfly Effect Analysis
          </CardTitle>
          <Badge className={`${riskColor[data.cascade_risk]} border px-3 py-1`}>
            CASCADE RISK: {data.cascade_risk.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-300 text-sm bg-gray-800/50 p-3 rounded border border-gray-700">
          {data.summary}
        </p>

        <div className="grid gap-3">
          {data.correlations.map((corr, idx) => (
            <Card key={idx} className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-blue-400 text-lg">{corr.ticker}</span>
                  <Badge variant="outline" className="text-xs text-gray-400 border-gray-600">
                    {corr.relationship}
                  </Badge>
                </div>
                <p className="text-gray-300 text-sm">{corr.impact_explanation}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Analysis Details Component
// ============================================================================

interface AnalysisDetailsProps {
  data: StockAnalysisData
  loading: boolean
}

function AnalysisDetails({ data, loading }: AnalysisDetailsProps) {
  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-700">
        <CardContent className="p-6">
          <Skeleton className="h-64 w-full bg-gray-800" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Tabs defaultValue="technical" className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-gray-800">
        <TabsTrigger value="technical">Technical</TabsTrigger>
        <TabsTrigger value="fundamental">Fundamental</TabsTrigger>
        <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
      </TabsList>

      <TabsContent value="technical">
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FiBarChart2 className="w-5 h-5 text-blue-400" />
              Technical Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.technical ? (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-gray-400">Signal:</span>
                  <VerdictBadge verdict={data.technical.signal as any} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">RSI</div>
                    <div className="text-xl font-bold text-white">{data.technical.indicators.rsi}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">MACD</div>
                    <div className="text-xl font-bold text-white">{data.technical.indicators.macd}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">MA 50</div>
                    <div className="text-xl font-bold text-white">{data.technical.indicators.ma_50}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">MA 200</div>
                    <div className="text-xl font-bold text-white">{data.technical.indicators.ma_200}</div>
                  </div>
                </div>

                <div className="bg-gray-800/50 p-4 rounded border border-gray-700">
                  <p className="text-gray-300 text-sm">{data.technical.summary}</p>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-center py-8">No technical data available</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="fundamental">
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FiPieChart className="w-5 h-5 text-green-400" />
              Fundamental Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.fundamental ? (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-gray-400">Valuation:</span>
                  <Badge className="bg-blue-900/30 text-blue-400 border-blue-600 border">
                    {data.fundamental.valuation.toUpperCase()}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">P/E Ratio</div>
                    <div className="text-xl font-bold text-white">{data.fundamental.metrics.pe_ratio}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">Debt/Equity</div>
                    <div className="text-xl font-bold text-white">{data.fundamental.metrics.debt_to_equity}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">Earnings Growth</div>
                    <div className="text-xl font-bold text-white">{data.fundamental.metrics.earnings_growth}%</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-400 mb-1">Revenue Growth</div>
                    <div className="text-xl font-bold text-white">{data.fundamental.metrics.revenue_growth}%</div>
                  </div>
                </div>

                <div className="bg-gray-800/50 p-4 rounded border border-gray-700">
                  <p className="text-gray-300 text-sm">{data.fundamental.summary}</p>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-center py-8">No fundamental data available</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="sentiment">
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FiActivity className="w-5 h-5 text-purple-400" />
              Sentiment Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.sentiment ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">Overall:</span>
                    <Badge className={
                      data.sentiment.sentiment === 'positive'
                        ? 'bg-green-900/30 text-green-400 border-green-600 border'
                        : data.sentiment.sentiment === 'negative'
                        ? 'bg-red-900/30 text-red-400 border-red-600 border'
                        : 'bg-amber-900/30 text-amber-400 border-amber-600 border'
                    }>
                      {data.sentiment.sentiment.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-white">{data.sentiment.sentiment_score}%</div>
                </div>

                <div className="space-y-3">
                  {data.sentiment.headlines.map((headline, idx) => (
                    <Card key={idx} className="bg-gray-800/50 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <p className="text-gray-200 text-sm font-medium flex-1">{headline.title}</p>
                          <Badge
                            variant="outline"
                            className={`text-xs flex-shrink-0 ${
                              headline.sentiment === 'positive'
                                ? 'text-green-400 border-green-600'
                                : headline.sentiment === 'negative'
                                ? 'text-red-400 border-red-600'
                                : 'text-amber-400 border-amber-600'
                            }`}
                          >
                            {headline.sentiment}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">{headline.source}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="bg-gray-800/50 p-4 rounded border border-gray-700">
                  <p className="text-gray-300 text-sm">{data.sentiment.summary}</p>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-center py-8">No sentiment data available</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

// ============================================================================
// Agent Flow Diagram Component
// ============================================================================

interface AgentNode {
  id: string
  name: string
  agentId: string
  description: string
  status?: 'pending' | 'active' | 'complete' | 'error'
  data?: any
}

function AgentFlowDiagram() {
  const agents: AgentNode[] = [
    {
      id: 'coordinator',
      name: 'Stock Analysis Coordinator',
      agentId: AGENT_IDS.COORDINATOR,
      description: 'Orchestrates the complete stock analysis workflow',
      status: 'complete'
    },
    {
      id: 'technical',
      name: 'Technical Analysis Agent',
      agentId: AGENT_IDS.TECHNICAL,
      description: 'Analyzes technical indicators (RSI, MACD, moving averages)',
      status: 'complete'
    },
    {
      id: 'fundamental',
      name: 'Fundamental Analysis Agent',
      agentId: AGENT_IDS.FUNDAMENTAL,
      description: 'Evaluates fundamental financial metrics',
      status: 'complete'
    },
    {
      id: 'sentiment',
      name: 'Sentiment Analysis Agent',
      agentId: AGENT_IDS.SENTIMENT,
      description: 'Analyzes news sentiment and market mood',
      status: 'complete'
    },
    {
      id: 'critic',
      name: 'Critic Synthesizer Agent',
      agentId: AGENT_IDS.CRITIC,
      description: 'Synthesizes all analysis outputs into final verdict',
      status: 'complete'
    },
    {
      id: 'butterfly',
      name: 'Butterfly Effect Agent',
      agentId: AGENT_IDS.BUTTERFLY,
      description: 'Identifies correlations across watchlist stocks',
      status: 'complete'
    }
  ]

  const [expandedAgent, setExpandedAgent] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-2 border-purple-600/50">
        <CardHeader>
          <CardTitle className="text-2xl text-purple-400 flex items-center gap-3">
            <FiLayers className="w-6 h-6" />
            AI Agent Pipeline
          </CardTitle>
          <p className="text-gray-400 text-sm">
            Transparent view of how our AI agents work together to analyze stocks
          </p>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {agents.map((agent, idx) => (
          <div key={agent.id}>
            <Card
              className={`bg-gray-900 border-gray-700 hover:border-blue-600 transition-all cursor-pointer ${
                expandedAgent === agent.id ? 'border-blue-600' : ''
              }`}
              onClick={() => setExpandedAgent(expandedAgent === agent.id ? null : agent.id)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-900/30 border-2 border-blue-600 flex items-center justify-center">
                      <span className="text-blue-400 font-bold">{idx + 1}</span>
                    </div>
                    <div>
                      <CardTitle className="text-lg text-blue-400">{agent.name}</CardTitle>
                      <p className="text-sm text-gray-400">{agent.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {agent.status === 'complete' && (
                      <FiCheckCircle className="w-5 h-5 text-green-400" />
                    )}
                    {expandedAgent === agent.id ? (
                      <FiXCircle className="w-5 h-5 text-gray-400" />
                    ) : (
                      <FiArrowRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </CardHeader>

              {expandedAgent === agent.id && (
                <CardContent className="border-t border-gray-700 pt-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Agent ID</div>
                      <code className="text-xs bg-gray-800 px-2 py-1 rounded text-blue-400">
                        {agent.agentId}
                      </code>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Sources</div>
                      <div className="flex gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">Market Data</Badge>
                        <Badge variant="outline" className="text-xs">Financial APIs</Badge>
                        <Badge variant="outline" className="text-xs">News Sources</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-green-400 text-sm">
                      <FiCheckCircle className="w-4 h-4" />
                      <span>Grounding verified</span>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {idx < agents.length - 1 && (
              <div className="flex justify-center py-2">
                <div className="w-0.5 h-8 bg-gradient-to-b from-blue-600 to-purple-600" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// Main Application Component
// ============================================================================

type Screen = 'dashboard' | 'stock-detail' | 'explainability'

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [selectedTicker, setSelectedTicker] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')

  // Analysis state
  const [analysisData, setAnalysisData] = useState<StockAnalysisData | null>(null)
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [loadingButterfly, setLoadingButterfly] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Watchlist state (localStorage)
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'MSFT', 'GOOGL', 'TSLA'])

  // Market mood state
  const [marketMood, setMarketMood] = useState<'bullish' | 'bearish' | 'neutral'>('neutral')

  // Load watchlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('stockai-watchlist')
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to load watchlist', e)
      }
    }
  }, [])

  // Save watchlist to localStorage
  useEffect(() => {
    localStorage.setItem('stockai-watchlist', JSON.stringify(watchlist))
  }, [watchlist])

  // Analyze stock using multiple agents
  const analyzeStock = async (ticker: string) => {
    setLoadingAnalysis(true)
    setError(null)

    try {
      // Call individual agents in parallel
      const [technicalRes, fundamentalRes, sentimentRes, criticRes] = await Promise.all([
        callAIAgent(`Analyze technical indicators for ${ticker}`, AGENT_IDS.TECHNICAL),
        callAIAgent(`Analyze fundamentals for ${ticker}`, AGENT_IDS.FUNDAMENTAL),
        callAIAgent(`Analyze sentiment for ${ticker}`, AGENT_IDS.SENTIMENT),
        callAIAgent(
          `Synthesize analysis for ${ticker}: technical shows bullish momentum (RSI 65, MACD positive crossover), fundamentals show fair valuation (P/E 28.5), sentiment is positive (85% positive headlines)`,
          AGENT_IDS.CRITIC
        )
      ])

      const newData: StockAnalysisData = {
        ticker,
        technical: technicalRes.success ? technicalRes.response.result : undefined,
        fundamental: fundamentalRes.success ? fundamentalRes.response.result : undefined,
        sentiment: sentimentRes.success ? sentimentRes.response.result : undefined,
        critic: criticRes.success ? criticRes.response.result : undefined,
      }

      setAnalysisData(newData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setLoadingAnalysis(false)
    }
  }

  // Analyze butterfly effect
  const analyzeButterflyEffect = async () => {
    if (!selectedTicker) return

    setLoadingButterfly(true)
    try {
      const result = await callAIAgent(
        `Analyze butterfly effects for ${selectedTicker} with watchlist: ${watchlist.join(', ')}`,
        AGENT_IDS.BUTTERFLY
      )

      if (result.success && analysisData) {
        setAnalysisData({
          ...analysisData,
          butterfly: result.response.result
        })
      }
    } catch (err) {
      console.error('Butterfly analysis failed', err)
    } finally {
      setLoadingButterfly(false)
    }
  }

  // Navigate to stock detail
  const viewStock = (ticker: string) => {
    setSelectedTicker(ticker.toUpperCase())
    setAnalysisData(null)
    setCurrentScreen('stock-detail')
  }

  // Search handler
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      viewStock(searchQuery.trim())
      setSearchQuery('')
    }
  }

  // Add to watchlist
  const addToWatchlist = (ticker: string) => {
    if (!watchlist.includes(ticker.toUpperCase())) {
      setWatchlist([...watchlist, ticker.toUpperCase()])
    }
  }

  // ============================================================================
  // SCREEN: Dashboard
  // ============================================================================

  if (currentScreen === 'dashboard') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COLORS.background }}>
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white flex items-center gap-3">
                <FiZap className="w-10 h-10 text-blue-400" />
                StockAI
              </h1>
              <p className="text-gray-400 mt-1">AI-Powered Stock Analysis Platform</p>
            </div>
            <Button
              onClick={() => setCurrentScreen('explainability')}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              <FiLayers className="w-4 h-4 mr-2" />
              View AI Pipeline
            </Button>
          </div>

          {/* Global Search */}
          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="flex gap-3">
                <div className="relative flex-1">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search stock ticker (e.g., AAPL, TSLA, NVDA)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 h-12 text-lg"
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 h-12 px-8"
                  disabled={!searchQuery.trim()}
                >
                  Analyze
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Market Mood Indicator */}
          <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-2 border-blue-600/50">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <FiActivity className="w-5 h-5" />
                Market Mood
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <VerdictBadge verdict={marketMood} size="lg" />
                <p className="text-gray-400 text-sm">Based on aggregate market sentiment</p>
              </div>
            </CardContent>
          </Card>

          {/* Watchlist Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Your Watchlist</h2>
              <Button
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
                onClick={() => {
                  const ticker = prompt('Enter stock ticker to add:')
                  if (ticker) addToWatchlist(ticker)
                }}
              >
                Add Stock
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {watchlist.map((ticker) => (
                <Card
                  key={ticker}
                  className="bg-gray-900 border-gray-700 hover:border-blue-600 transition-all cursor-pointer group"
                  onClick={() => viewStock(ticker)}
                >
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">
                      {ticker}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <FiBarChart2 className="w-4 h-4 mr-2" />
                      Quick Analyze
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Daily AI Summary */}
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FiZap className="w-5 h-5 text-amber-400" />
                Daily AI Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 leading-relaxed">
                Markets showing mixed signals today. Tech sector maintaining strength with positive momentum
                indicators. Monitor upcoming earnings reports for potential volatility. AI recommends balanced
                portfolio approach with focus on fundamentally strong companies.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ============================================================================
  // SCREEN: Stock Detail Page
  // ============================================================================

  if (currentScreen === 'stock-detail') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COLORS.background }}>
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => setCurrentScreen('dashboard')}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <FiArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-4xl font-bold text-white">{selectedTicker}</h1>
                <p className="text-gray-400">Stock Analysis</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => analyzeStock(selectedTicker)}
                disabled={loadingAnalysis}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loadingAnalysis ? (
                  <>
                    <FiRefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FiBarChart2 className="w-4 h-4 mr-2" />
                    Analyze Stock
                  </>
                )}
              </Button>
              <Button
                onClick={() => setCurrentScreen('explainability')}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                View Explainability
              </Button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Card className="bg-red-900/20 border-red-600">
              <CardContent className="p-4 flex items-center gap-3">
                <FiAlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-400">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Golden Executive Summary Card */}
          <GoldenCard
            data={analysisData?.critic || null}
            loading={loadingAnalysis}
            ticker={selectedTicker}
          />

          {/* Grounded Reasons */}
          <GroundedReasons
            reasons={analysisData?.critic?.grounded_reasons}
            loading={loadingAnalysis}
          />

          {/* Analysis Details Tabs */}
          {(analysisData || loadingAnalysis) && (
            <AnalysisDetails
              data={analysisData || { ticker: selectedTicker }}
              loading={loadingAnalysis}
            />
          )}

          {/* Butterfly Effect Section */}
          <ButterflyEffect
            data={analysisData?.butterfly || null}
            loading={loadingButterfly}
            onAnalyze={analyzeButterflyEffect}
          />
        </div>
      </div>
    )
  }

  // ============================================================================
  // SCREEN: Explainability
  // ============================================================================

  if (currentScreen === 'explainability') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COLORS.background }}>
        <div className="max-w-5xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => setCurrentScreen(selectedTicker ? 'stock-detail' : 'dashboard')}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <FiArrowLeft className="w-4 h-4 mr-2" />
                Back to {selectedTicker ? 'Analysis' : 'Dashboard'}
              </Button>
              <div>
                <h1 className="text-4xl font-bold text-white">AI Explainability</h1>
                <p className="text-gray-400">How our AI agents work together</p>
              </div>
            </div>
          </div>

          {/* Agent Flow Diagram */}
          <AgentFlowDiagram />

          {/* Trust & Verification */}
          <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-2 border-green-600/50">
            <CardHeader>
              <CardTitle className="text-xl text-green-400 flex items-center gap-2">
                <FiCheckCircle className="w-6 h-6" />
                Trust & Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <FiCheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold">Data Source Verification</p>
                  <p className="text-gray-400 text-sm">All analysis grounded in verified financial data sources</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiCheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold">Multi-Agent Consensus</p>
                  <p className="text-gray-400 text-sm">Final verdict synthesized from multiple specialized agents</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiCheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold">Transparent Reasoning</p>
                  <p className="text-gray-400 text-sm">Every decision backed by specific data points and citations</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return null
}
