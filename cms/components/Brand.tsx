/**
 * NECom branding for the admin panel (registered in payload.config.ts, styled in
 * app/(payload)/custom.scss). The SVGs are used as masks, so they follow the light/dark theme.
 */

/** Full logo: login screen. */
export function NecomLogo() {
  return <span className="necom-logo" role="img" aria-label="NECom" />
}

/** "N" symbol: the home link in the top bar. */
export function NecomSymbol() {
  return <span className="necom-symbol" role="img" aria-label="NECom" />
}
