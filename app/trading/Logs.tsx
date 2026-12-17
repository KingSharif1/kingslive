import { snapshot, strategyTitle } from '@/lib/trading/snapshot'
import { closedTradeStats, formatPrice, formatUsd, formatWhen, signedClass } from '@/lib/trading/format'
import { Empty, ModeBadge, Table } from './ui'

export function Logs() {
  const { trades, signals, events } = snapshot.db
  const stats = closedTradeStats(trades)

  return (
    <>
      <section id="trades">
        <h2>Trades logged</h2>
        <p className="sub">
          {trades.length
            ? `${trades.length} trades in this snapshot · ${stats.wins} wins · total P/L ${formatUsd(stats.pnl, true)}. Every row is shadow-replay and marked simulated. This is not real-money profit.`
            : 'Trades the bot recorded while running in shadow or paper mode.'}
        </p>
        {!trades.length ? (
          <Empty>No trades logged in this snapshot.</Empty>
        ) : (
          <Table
            head={[
              { label: '#' },
              { label: 'Mode', left: true },
              { label: 'Strategy', left: true },
              { label: 'Symbol', left: true },
              { label: 'Entry', left: true },
              { label: 'Entry $' },
              { label: 'Exit', left: true },
              { label: 'Exit $' },
              { label: 'Qty' },
              { label: 'P/L' },
              { label: 'Exit reason', left: true },
              { label: 'Status', left: true },
            ]}
          >
            {trades.map((trade) => (
              <tr key={trade.id}>
                <td className="muted">{trade.id}</td>
                <td className="l">
                  <ModeBadge mode={trade.mode} />
                </td>
                <td className="l">{strategyTitle(trade.strategy)}</td>
                <td className="l">{trade.symbol}</td>
                <td className="l">{formatWhen(trade.entry_time, 'short')}</td>
                <td>{formatPrice(trade.entry_price)}</td>
                <td className="l">{formatWhen(trade.exit_time, 'short')}</td>
                <td>{formatPrice(trade.exit_price)}</td>
                <td>{trade.qty ?? '–'}</td>
                <td className={signedClass(trade.pnl)}>{formatUsd(trade.pnl, true)}</td>
                <td className="l">{trade.exit_reason || '–'}</td>
                <td className="l">
                  {trade.status || '–'}
                  {trade.status === 'simulated' ? ' · simulated' : ''}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </section>

      <section id="signals">
        <h2>Signals logged</h2>
        <p className="sub">
          Every entry the strategies produced in this snapshot, and what the bot decided. A decision of “simulated fill” or “queued for next bar” is a replay, not an order. “no keys: target only” means a target was written down and nothing was sent.
        </p>
        {!signals.length ? (
          <Empty>No signals logged in this snapshot.</Empty>
        ) : (
          <Table
            head={[
              { label: '#' },
              { label: 'Logged', left: true },
              { label: 'Mode', left: true },
              { label: 'Strategy', left: true },
              { label: 'Symbol', left: true },
              { label: 'Bar time', left: true },
              { label: 'Action', left: true },
              { label: 'Price' },
              { label: 'Stop' },
              { label: 'Target' },
              { label: 'Reason', left: true },
              { label: 'Decision', left: true },
            ]}
          >
            {signals.map((signal) => (
              <tr key={signal.id}>
                <td className="muted">{signal.id}</td>
                <td className="l">{formatWhen(signal.logged_at, 'short')}</td>
                <td className="l">
                  <ModeBadge mode={signal.mode} />
                </td>
                <td className="l">{strategyTitle(signal.strategy)}</td>
                <td className="l">{signal.symbol}</td>
                <td className="l">{formatWhen(signal.bar_time, 'short')}</td>
                <td className="l">{signal.action}</td>
                <td>{formatPrice(signal.price)}</td>
                <td>{formatPrice(signal.stop)}</td>
                <td>{formatPrice(signal.target)}</td>
                <td className="l">{signal.reason}</td>
                <td className="l muted">{signal.decision}</td>
              </tr>
            ))}
          </Table>
        )}
      </section>

      <section id="activity">
        <h2>Recent activity</h2>
        <p className="sub">Events in the snapshot, newest first. “Live data” here means the data was current. It does not mean live trading.</p>
        {!events.length ? (
          <Empty>No events in this snapshot.</Empty>
        ) : (
          <Table
            head={[
              { label: 'Time', left: true },
              { label: 'Mode', left: true },
              { label: 'Level', left: true },
              { label: 'Message', left: true },
            ]}
          >
            {events.map((event) => (
              <tr key={event.id}>
                <td className="l">{formatWhen(event.at)}</td>
                <td className="l">{event.mode || '–'}</td>
                <td className={`l lvl-${event.level || 'info'}`}>{event.level || '–'}</td>
                <td className="l">{event.message}</td>
              </tr>
            ))}
          </Table>
        )}
      </section>

      <section id="reports">
        <h2>Reports</h2>
        <p className="sub">
          The text files from the snapshot’s reports folder, unchanged. They describe simulated tests. “Starting equity” in the backtest file is the pretend account size used inside that test, not a brokerage balance.
        </p>
        {!snapshot.reports.length ? (
          <Empty>No reports in this snapshot.</Empty>
        ) : (
          <div className="reports">
            {snapshot.reports.map((report) => (
              <details key={report.name} open={report.name !== 'daily-2026-12-16.txt'}>
                <summary>
                  <span>{report.name}</span>
                  <span className="muted">modified {formatWhen(report.modified)}</span>
                </summary>
                <pre>{report.text}</pre>
              </details>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
