import type { Metadata } from 'next'
import { formatWhen } from '@/lib/trading/format'
import { snapshot } from '@/lib/trading/snapshot'
import { Learn } from './Learn'
import { Logs } from './Logs'
import { Overview } from './Overview'
import { Strategies } from './Strategies'
import './trading.css'

export const metadata: Metadata = {
  title: 'Trading desk · King Sharif',
  description:
    'A public snapshot of simulated trading-bot backtests, shadow-replay trades, and a plain-language guide to reading them. Not financial advice. The live log stays on the desktop.',
  alternates: { canonical: '/trading' },
}

const NAV = [
  ['overview', 'Overview'],
  ['strategies', 'Strategies'],
  ['trades', 'Trades'],
  ['signals', 'Signals'],
  ['activity', 'Activity'],
  ['reports', 'Reports'],
  ['learn', 'Learn'],
] as const

export default function TradingPage() {
  return (
    <div className="tdesk">
      <a className="skip" href="#overview">
        Skip to overview
      </a>
      <header className="top">
        <div className="topin">
          <div className="brand">
            <div className="logo" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M14 7h7v7" />
              </svg>
            </div>
            <h1>
              Trading Bot <span className="who">· King Sharif</span>
            </h1>
          </div>
          <nav aria-label="Dashboard sections">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="live">
            <span className="dot" aria-hidden="true" />
            <span>Snapshot · {formatWhen(snapshot.generated_at)}</span>
          </div>
        </div>
      </header>

      <main className="wrap">
        <div className="banner" role="note">
          <span aria-hidden="true">!</span>
          <div>
            <b>Snapshot, simulated only.</b> Backtests and shadow-replay trades are simulated on historical data. They are not real-money results and they do not show what live trading would earn. This public page is a copy taken from the desktop log. The live bot log stays on the desktop and is not connected here. The page is read-only and never places orders. Not financial advice.
          </div>
        </div>

        <Overview />
        <Strategies />
        <Logs />
        <Learn />

        <footer className="colophon">
          <p>
            Public snapshot · {formatWhen(snapshot.generated_at)} · simulated research log · not a brokerage account · not financial advice.
          </p>
          <p>
            <a href="https://kingsharif.com">King Sharif</a>
          </p>
        </footer>
      </main>
    </div>
  )
}
