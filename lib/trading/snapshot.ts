import raw from './public-snapshot.json'
import type { SplitName, Strategy, TradingSnapshot, Variant } from './types'

function assertSnapshot(value: typeof raw): TradingSnapshot {
  if (!value || typeof value !== 'object') {
    throw new Error('trading snapshot is empty')
  }
  if ('account' in value) {
    throw new Error('trading snapshot must not include an account block')
  }
  const snapshot = value as TradingSnapshot
  if (snapshot.db.strategies.length !== 5) {
    throw new Error(`trading snapshot: expected 5 strategies, got ${snapshot.db.strategies.length}`)
  }
  if (snapshot.db.trades.length !== snapshot.db.counts.trades) {
    throw new Error('trading snapshot: trade count does not match the log')
  }
  if (snapshot.db.signals.length !== snapshot.db.counts.signals) {
    throw new Error('trading snapshot: signal count does not match the log')
  }
  const variantCount = snapshot.db.strategies.reduce((sum, strategy) => sum + strategy.variants.length, 0)
  if (variantCount !== snapshot.db.counts.variants) {
    throw new Error('trading snapshot: variant count does not match the log')
  }
  return snapshot
}

export const snapshot: TradingSnapshot = assertSnapshot(raw)

export function strategyByKey(key: string): Strategy {
  const strategy = snapshot.db.strategies.find((item) => item.key === key)
  if (!strategy) throw new Error(`missing strategy ${key}`)
  return strategy
}

export function mustVariant(strategyKey: string, symbol: string, split: SplitName): Variant {
  const strategy = strategyByKey(strategyKey)
  const variant = strategy.variants.find((item) => item.symbol === symbol && item.split === split)
  if (!variant) throw new Error(`missing variant ${strategyKey} ${symbol} ${split}`)
  return variant
}

export function backtestReport(): string {
  const report = snapshot.reports.find((item) => item.name === 'backtest-summary.txt')
  if (!report) throw new Error('missing backtest-summary.txt')
  return report.text
}

const STRATEGY_NAMES: Record<string, string> = {
  orb: 'Opening Range Breakout',
  vwap_pullback: 'VWAP Pullback',
  ma_momentum: 'Moving-Average Momentum',
  trend_filter: 'Daily Trend Filter',
  monthly_momentum: 'Monthly Momentum',
}

export function strategyTitle(key: string): string {
  return STRATEGY_NAMES[key] ?? key
}
