// Black-Scholes options pricing engine with Greeks

export function normalCDF(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x))
  const poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  const pdf = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
  const cdf = 1 - pdf * poly
  return x >= 0 ? cdf : 1 - cdf
}

export function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
}

export interface OptionGreeks {
  price: number
  delta: number
  gamma: number
  theta: number  // per calendar day
  vega: number   // per 1% IV change
  rho: number    // per 1% rate change
  iv: number
}

export function blackScholes(
  S: number,
  K: number,
  T: number,       // years to expiry
  r: number,       // annual risk-free rate (e.g. 0.05)
  sigma: number,   // annual implied vol (e.g. 0.30)
  type: 'call' | 'put'
): OptionGreeks {
  if (T <= 0) {
    const intrinsic = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0)
    return {
      price: intrinsic,
      delta: type === 'call' ? (S > K ? 1 : 0) : (S < K ? -1 : 0),
      gamma: 0, theta: 0, vega: 0, rho: 0, iv: sigma,
    }
  }

  const sqrtT = Math.sqrt(T)
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT)
  const d2 = d1 - sigma * sqrtT

  const Nd1 = normalCDF(d1)
  const Nd2 = normalCDF(d2)
  const Nnd1 = normalCDF(-d1)
  const Nnd2 = normalCDF(-d2)
  const nd1 = normalPDF(d1)
  const discount = Math.exp(-r * T)

  let price: number
  let delta: number
  let rho: number

  if (type === 'call') {
    price = S * Nd1 - K * discount * Nd2
    delta = Nd1
    rho = K * T * discount * Nd2 / 100
  } else {
    price = K * discount * Nnd2 - S * Nnd1
    delta = Nd1 - 1
    rho = -K * T * discount * Nnd2 / 100
  }

  const gamma = nd1 / (S * sigma * sqrtT)
  const theta = type === 'call'
    ? (-S * nd1 * sigma / (2 * sqrtT) - r * K * discount * Nd2) / 365
    : (-S * nd1 * sigma / (2 * sqrtT) + r * K * discount * Nnd2) / 365
  const vega = S * nd1 * sqrtT / 100

  return {
    price: Math.max(price, 0),
    delta,
    gamma,
    theta,
    vega,
    rho,
    iv: sigma,
  }
}

// Box-Muller standard normal random
export function normalRandom(): number {
  const u1 = Math.max(Math.random(), 1e-10)
  const u2 = Math.random()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

// Geometric Brownian Motion one-step
export function gbmStep(S: number, mu: number, sigma: number, dt: number): number {
  const drift = (mu - 0.5 * sigma * sigma) * dt
  const diffusion = sigma * Math.sqrt(dt) * normalRandom()
  return S * Math.exp(drift + diffusion)
}

// Generate OHLC candle from a GBM path
export function generateCandle(open: number, mu: number, sigma: number, dt: number): {
  open: number; high: number; low: number; close: number
} {
  let high = open
  let low = open
  let price = open
  const steps = 10
  for (let i = 0; i < steps; i++) {
    price = gbmStep(price, mu, sigma, dt / steps)
    high = Math.max(high, price)
    low = Math.min(low, price)
  }
  return { open, high, low, close: price }
}

// Calculate IV from market price using bisection (Newton-Raphson would be faster but bisection is simpler)
export function impliedVolatility(
  marketPrice: number,
  S: number,
  K: number,
  T: number,
  r: number,
  type: 'call' | 'put'
): number {
  let lo = 0.01
  let hi = 5.0
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    const price = blackScholes(S, K, T, r, mid, type).price
    if (price < marketPrice) lo = mid
    else hi = mid
    if (Math.abs(hi - lo) < 0.0001) break
  }
  return (lo + hi) / 2
}
