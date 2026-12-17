export type SplitName = 'in_sample' | 'held_out' | 'full'

export type ProfitFactor = number | 'inf'

export interface Variant {
  id: number
  run_at: string
  strategy: string
  symbol: string
  params: string
  split: SplitName | string
  start: string
  end: string
  trades: number
  wins: number
  total_return: number
  cagr: number
  max_drawdown: number
  sharpe: number
  avg_trade_pct: number
  profit_factor: ProfitFactor
  exposure: number
  spy_buy_hold_return: number
  data_source: string
  notes: string
}

export interface StrategyLogged {
  trades: number
  closed: number
  wins: number
  pnl: number | null
  modes: string[]
  signals: number
}

export interface Strategy {
  key: string
  title: string
  kind: string
  description: string
  slow: boolean
  symbols: string[]
  params: string
  variants: Variant[]
  logged: StrategyLogged
}

export interface Signal {
  id: number
  logged_at: string
  mode: string
  strategy: string
  symbol: string
  bar_time: string
  action: string
  price: number | null
  stop: number | null
  target: number | null
  reason: string
  decision: string
}

export interface Trade {
  id: number
  mode: string
  strategy: string
  symbol: string
  entry_time: string
  entry_price: number
  exit_time: string | null
  exit_price: number | null
  qty: number | null
  pnl: number | null
  exit_reason: string | null
  status: string
}

export interface BotEvent {
  id: number
  at: string
  mode: string
  level: string
  message: string
}

export interface ReportFile {
  name: string
  text: string
  modified: string
}

export interface TradingSnapshot {
  generated_at: string
  mode: string
  db: {
    exists: boolean
    db_modified: string
    counts: {
      variants: number
      signals: number
      trades: number
      events: number
    }
    heartbeat: {
      at: string
      mode: string
    } | null
    strategies: Strategy[]
    signals: Signal[]
    trades: Trade[]
    events: BotEvent[]
  }
  reports: ReportFile[]
}

export interface SpyReferenceRow {
  period: string
  split: string
  start: string
  end: string
  totalReturn: string
  cagr: string
  maxDrawdown: string
  sharpe: string
}
