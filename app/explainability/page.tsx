'use client'

/**
 * StockAI - Explainability Screen
 *
 * Purpose: Build trust through transparent AI reasoning visualization
 * Features:
 * - Agent flow diagram showing the pipeline
 * - Expandable agent cards with IDs and data sources
 * - Visual connections between agents
 * - Grounding verification indicators
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  FiActivity,
  FiArrowLeft,
  FiArrowRight,
  FiBarChart2,
  FiLayers,
  FiShield,
  FiCheckCircle,
  FiDatabase,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi'

// ============================================================================
// Agent Configuration
// ============================================================================

const agents = [
  {
    id: '698586476417bacaca9cf8fe',
    name: 'Stock Analysis Coordinator',
    type: 'Manager Agent',
    role: 'Orchestrates all analysis agents and routes outputs to Critic',
    dataSources: ['Manages sub-agent workflow'],
    color: '#58A6FF',
    icon: FiLayers,
    position: 'manager'
  },
  {
    id: '698585e8b90162af337b1e43',
    name: 'Technical Analysis Agent',
    type: 'Sub-Agent',
    role: 'Analyzes RSI, MACD, moving averages, volume patterns',
    dataSources: ['Stock Price API', 'Technical Indicators API', 'Volume Data'],
    color: '#238636',
    icon: FiBarChart2,
    position: 'sub-agent'
  },
  {
    id: '698585f91caa4e686dd66daa',
    name: 'Fundamental Analysis Agent',
    type: 'Sub-Agent',
    role: 'Evaluates P/E ratio, Debt-to-Equity, earnings growth, revenue trends',
    dataSources: ['Financial Data API', 'Earnings Reports', 'Balance Sheets'],
    color: '#238636',
    icon: FiDatabase,
    position: 'sub-agent'
  },
  {
    id: '69858609b90162af337b1e45',
    name: 'Sentiment Analysis Agent',
    type: 'Sub-Agent',
    role: 'Analyzes real-time news headlines and market sentiment',
    dataSources: ['News API', 'Social Media Feeds', 'Market Sentiment Indices'],
    color: '#238636',
    icon: FiActivity,
    position: 'sub-agent'
  },
  {
    id: '6985861cb90162af337b1e4a',
    name: 'Critic Synthesizer Agent',
    type: 'Sub-Agent (Critic)',
    role: 'Cross-checks all outputs, resolves conflicts, produces final verdict',
    dataSources: ['Technical Agent Output', 'Fundamental Agent Output', 'Sentiment Agent Output'],
    color: '#D29922',
    icon: FiShield,
    position: 'critic'
  },
  {
    id: '6985863207ec48e3dc90a165',
    name: 'Butterfly Effect Agent',
    type: 'Independent Agent',
    role: 'Identifies hidden correlations across user watchlist',
    dataSources: ['User Watchlist Data', 'Correlation Matrices', 'Sector Relationships'],
    color: '#D29922',
    icon: FiCheckCircle,
    position: 'independent'
  }
]

// ============================================================================
// Components
// ============================================================================

function AgentCard({
  agent,
  expanded,
  onToggle
}: {
  agent: typeof agents[0]
  expanded: boolean
  onToggle: () => void
}) {
  const Icon = agent.icon

  return (
    <Card
      className="bg-[#161B22] border-[#30363D] hover:border-[#58A6FF] transition-all cursor-pointer"
      onClick={onToggle}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${agent.color}20`, borderColor: agent.color, borderWidth: '2px' }}
            >
              <Icon className="w-6 h-6" style={{ color: agent.color }} />
            </div>
            <div>
              <CardTitle className="text-white text-lg mb-1">{agent.name}</CardTitle>
              <Badge style={{ backgroundColor: `${agent.color}30`, color: agent.color }}>
                {agent.type}
              </Badge>
            </div>
          </div>
          {expanded ? (
            <FiChevronUp className="text-gray-400" />
          ) : (
            <FiChevronDown className="text-gray-400" />
          )}
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          {/* Role */}
          <div>
            <p className="text-gray-400 text-sm font-semibold mb-2">Role</p>
            <p className="text-gray-300 text-sm">{agent.role}</p>
          </div>

          {/* Agent ID */}
          <div>
            <p className="text-gray-400 text-sm font-semibold mb-2">Agent ID</p>
            <code className="text-[#58A6FF] text-xs bg-[#0D1117] px-3 py-2 rounded block font-mono">
              {agent.id}
            </code>
          </div>

          {/* Data Sources */}
          <div>
            <p className="text-gray-400 text-sm font-semibold mb-2">Data Sources</p>
            <div className="space-y-2">
              {agent.dataSources.map((source, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <FiCheckCircle className="text-[#238636] flex-shrink-0" />
                  <span className="text-gray-300">{source}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grounding Verification */}
          <div className="bg-[#238636]/10 border border-[#238636] rounded-lg p-3">
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-[#238636]" />
              <span className="text-[#238636] font-semibold text-sm">
                All outputs grounded in real data
              </span>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

function FlowDiagram() {
  return (
    <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-8 overflow-x-auto">
      <div className="min-w-max">
        {/* User Input */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-32 h-32 bg-gradient-to-br from-[#58A6FF] to-[#238636] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiActivity className="w-12 h-12 mx-auto mb-2" />
              <p className="font-bold">User Input</p>
              <p className="text-xs opacity-80">Stock Ticker</p>
            </div>
          </div>
          <div className="h-12 w-0.5 bg-[#30363D] mt-2" />
          <FiArrowRight className="w-6 h-6 text-[#30363D] rotate-90" />
        </div>

        {/* Manager Agent */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-48 h-32 bg-[#58A6FF]/20 border-2 border-[#58A6FF] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiLayers className="w-10 h-10 mx-auto mb-2 text-[#58A6FF]" />
              <p className="font-bold">Manager Agent</p>
              <p className="text-xs text-gray-400">Orchestrator</p>
            </div>
          </div>
          <div className="h-12 w-0.5 bg-[#30363D] mt-2" />
          <FiArrowRight className="w-6 h-6 text-[#30363D] rotate-90" />
        </div>

        {/* Sub-Agents Row */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="w-32 h-32 bg-[#238636]/20 border-2 border-[#238636] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiBarChart2 className="w-8 h-8 mx-auto mb-1 text-[#238636]" />
              <p className="font-semibold text-sm">Technical</p>
            </div>
          </div>
          <div className="w-32 h-32 bg-[#238636]/20 border-2 border-[#238636] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiDatabase className="w-8 h-8 mx-auto mb-1 text-[#238636]" />
              <p className="font-semibold text-sm">Fundamental</p>
            </div>
          </div>
          <div className="w-32 h-32 bg-[#238636]/20 border-2 border-[#238636] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiActivity className="w-8 h-8 mx-auto mb-1 text-[#238636]" />
              <p className="font-semibold text-sm">Sentiment</p>
            </div>
          </div>
        </div>

        {/* Arrow to Critic */}
        <div className="flex justify-center mb-4">
          <FiArrowRight className="w-6 h-6 text-[#30363D] rotate-90" />
        </div>

        {/* Critic Agent */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-48 h-32 bg-[#D29922]/20 border-2 border-[#D29922] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiShield className="w-10 h-10 mx-auto mb-2 text-[#D29922]" />
              <p className="font-bold">Critic Agent</p>
              <p className="text-xs text-gray-400">Synthesis & Validation</p>
            </div>
          </div>
          <div className="h-12 w-0.5 bg-[#30363D] mt-2" />
          <FiArrowRight className="w-6 h-6 text-[#30363D] rotate-90" />
        </div>

        {/* Final Verdict */}
        <div className="flex flex-col items-center">
          <div className="w-40 h-32 bg-gradient-to-br from-[#238636] to-[#58A6FF] rounded-lg flex items-center justify-center shadow-lg">
            <div className="text-center text-white">
              <FiCheckCircle className="w-10 h-10 mx-auto mb-2" />
              <p className="font-bold">Clear Verdict</p>
              <p className="text-xs opacity-80">To User</p>
            </div>
          </div>
        </div>

        {/* Butterfly Effect (Side Branch) */}
        <div className="absolute right-8 top-48 w-40 h-32 bg-[#D29922]/20 border-2 border-[#D29922] rounded-lg flex items-center justify-center shadow-lg">
          <div className="text-center text-white">
            <FiCheckCircle className="w-8 h-8 mx-auto mb-1 text-[#D29922]" />
            <p className="font-semibold text-sm">Butterfly Effect</p>
            <p className="text-xs text-gray-400">Independent</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function ExplainabilityPage() {
  const router = useRouter()
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null)

  const toggleAgent = (agentId: string) => {
    setExpandedAgent(expandedAgent === agentId ? null : agentId)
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
                onClick={() => router.back()}
                className="text-gray-400 hover:text-white"
              >
                <FiArrowLeft className="mr-2" />
                Back to Analysis
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#58A6FF] to-[#238636] rounded flex items-center justify-center">
                  <FiActivity className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">StockAI</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">How StockAI Makes Decisions</h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Transparent AI reasoning through our multi-agent architecture
          </p>
        </div>

        {/* Flow Diagram */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-white mb-6">Agent Pipeline Flow</h3>
          <FlowDiagram />
        </div>

        {/* Agent Details */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-white mb-6">Agent Details</h3>
          <p className="text-gray-400 mb-6">Click on any agent to expand and see its configuration</p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                expanded={expandedAgent === agent.id}
                onToggle={() => toggleAgent(agent.id)}
              />
            ))}
          </div>
        </div>

        {/* Trust & Verification */}
        <Card className="bg-[#161B22] border-[#30363D]">
          <CardHeader>
            <CardTitle className="text-white text-2xl flex items-center gap-2">
              <FiShield className="text-[#238636]" />
              Trust & Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-[#0D1117] rounded-lg">
                <FiCheckCircle className="w-12 h-12 text-[#238636] mx-auto mb-3" />
                <h4 className="text-white font-semibold mb-2">Grounded Insights</h4>
                <p className="text-gray-400 text-sm">
                  Every claim is backed by specific data points and metrics
                </p>
              </div>
              <div className="text-center p-6 bg-[#0D1117] rounded-lg">
                <FiLayers className="w-12 h-12 text-[#58A6FF] mx-auto mb-3" />
                <h4 className="text-white font-semibold mb-2">Multi-Agent Validation</h4>
                <p className="text-gray-400 text-sm">
                  Critic agent cross-checks all outputs for consistency
                </p>
              </div>
              <div className="text-center p-6 bg-[#0D1117] rounded-lg">
                <FiDatabase className="w-12 h-12 text-[#D29922] mx-auto mb-3" />
                <h4 className="text-white font-semibold mb-2">Real-Time Data</h4>
                <p className="text-gray-400 text-sm">
                  Connected to live market data feeds, not static datasets
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="py-8 bg-[#161B22] border-t border-[#30363D] mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-500 text-sm">
            "Every insight is grounded in real market data. No blind tips."
          </p>
        </div>
      </footer>
    </div>
  )
}
