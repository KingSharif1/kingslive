/**
 * True when the request is for the trading subdomain.
 * `nextUrl.hostname` is `localhost` during `next dev` even if the Host header
 * is `trading.localhost`, so both are checked. Blog and ctroom stay on nextUrl.
 */
export function isTradingHost(hostname: string, hostHeader: string | null): boolean {
  const fromHeader = (hostHeader || '').split(':')[0].toLowerCase().split('.').filter(Boolean)[0]
  const fromUrl = hostname.split('.').filter(Boolean)[0]?.toLowerCase()
  return fromHeader === 'trading' || fromUrl === 'trading'
}

/**
 * Path to rewrite when the request host is the trading subdomain.
 * `/` and `/trading` both serve the dashboard. Other paths are prefixed
 * so a future route can live under `app/trading/` without catching the apex site.
 */
export function tradingPathname(pathname: string): string {
  if (pathname === '/' || pathname === '/trading' || pathname === '/trading/') {
    return '/trading'
  }
  if (pathname.startsWith('/trading/')) return pathname
  return `/trading${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}
