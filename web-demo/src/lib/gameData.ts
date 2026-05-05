// Game data: missions, achievements, educational content

export type PriceRegime = 'bull' | 'bear' | 'sideways' | 'volatile'

export interface MissionScenario {
  ticker: string
  startPrice: number
  volatility: number      // annualized (e.g. 0.30 = 30%)
  riskFreeRate: number
  daysToExpiry: number    // initial DTE
  regime: PriceRegime
  regimeMu: number        // annualized drift for simulation
  timeAccel: number       // game-days per real second
  ivSkew: number          // add to put IV vs call IV (e.g. 0.05)
}

export interface MissionObjective {
  id: string
  text: string
  hint?: string
}

export interface MissionLesson {
  title: string
  emoji: string
  body: string
  keyPoints: string[]
  formula?: string
}

export interface Mission {
  id: string
  world: number
  index: number
  title: string
  subtitle: string
  xpReward: number
  scenario: MissionScenario
  objectives: MissionObjective[]
  lesson: MissionLesson
  completionTip: string
}

export const WORLDS = [
  { id: 1, name: 'Options 101', emoji: '🎓', color: '#6366f1' },
  { id: 2, name: 'The Greeks', emoji: '⚡', color: '#06b6d4' },
  { id: 3, name: 'Strategies', emoji: '🎯', color: '#f59e0b' },
  { id: 4, name: 'Pro Trader', emoji: '🏆', color: '#ec4899' },
]

export const MISSIONS: Mission[] = [
  // ── WORLD 1: Options 101 ──────────────────────────────────────────────────
  {
    id: 'w1m1',
    world: 1, index: 1,
    title: 'Your First Call',
    subtitle: 'Buy a call option and profit from a rally',
    xpReward: 150,
    scenario: {
      ticker: 'AAPL',
      startPrice: 185,
      volatility: 0.22,
      riskFreeRate: 0.05,
      daysToExpiry: 30,
      regime: 'bull',
      regimeMu: 0.40,
      timeAccel: 1.5,
      ivSkew: 0.03,
    },
    objectives: [
      { id: 'buy_call', text: 'Buy at least 1 CALL option', hint: 'Click BUY on any strike in the CALL column' },
      { id: 'profit', text: 'Close your position with a profit', hint: 'Sell when your P&L turns green — the stock is rallying!' },
    ],
    lesson: {
      title: 'What is a Call Option?',
      emoji: '📈',
      body: 'A call option gives you the RIGHT (not obligation) to BUY 100 shares at the strike price before expiration. You pay a premium upfront. If the stock rises above your strike + premium paid, you profit.',
      keyPoints: [
        'Call options profit when the stock goes UP',
        'Max loss = premium paid (e.g. $320 for one contract)',
        'Max gain = theoretically unlimited',
        'Each contract = 100 shares',
      ],
      formula: 'Profit = (Stock Price − Strike) × 100 − Premium Paid',
    },
    completionTip: 'You just made money without owning a single share! That\'s the power of leverage.',
  },
  {
    id: 'w1m2',
    world: 1, index: 2,
    title: 'Bear Attack',
    subtitle: 'Buy a put and profit as the market falls',
    xpReward: 175,
    scenario: {
      ticker: 'TSLA',
      startPrice: 240,
      volatility: 0.55,
      riskFreeRate: 0.05,
      daysToExpiry: 21,
      regime: 'bear',
      regimeMu: -0.60,
      timeAccel: 1.5,
      ivSkew: 0.08,
    },
    objectives: [
      { id: 'buy_put', text: 'Buy at least 1 PUT option', hint: 'Click BUY under the PUT column' },
      { id: 'profit_put', text: 'Close with a profit of $200+', hint: 'TSLA is tanking — wait for your put to go deep ITM' },
    ],
    lesson: {
      title: 'What is a Put Option?',
      emoji: '📉',
      body: 'A put option gives you the RIGHT to SELL 100 shares at the strike price. Puts profit when the stock falls. They\'re like insurance — or a bet that a stock will drop.',
      keyPoints: [
        'Put options profit when the stock goes DOWN',
        'Great for hedging a long portfolio',
        'Max loss = premium paid',
        'Max gain = strike price × 100 (stock can only go to $0)',
      ],
      formula: 'Profit = (Strike − Stock Price) × 100 − Premium Paid',
    },
    completionTip: 'Puts let you profit from crashes without short-selling. Remember: puts on blue-chips are often expensive due to "put skew."',
  },
  {
    id: 'w1m3',
    world: 1, index: 3,
    title: 'The Time Thief',
    subtitle: 'Survive theta decay eating your premium',
    xpReward: 200,
    scenario: {
      ticker: 'AMZN',
      startPrice: 178,
      volatility: 0.30,
      riskFreeRate: 0.05,
      daysToExpiry: 14,
      regime: 'sideways',
      regimeMu: 0.02,
      timeAccel: 3,
      ivSkew: 0.04,
    },
    objectives: [
      { id: 'buy_option', text: 'Buy any option (call or put)', hint: 'Pick any strike you like' },
      { id: 'see_decay', text: 'Watch theta decay for 5+ trading days', hint: 'Notice how your premium shrinks even if price barely moves!' },
      { id: 'exit_before_zero', text: 'Exit before your option loses 80% of value', hint: 'Sometimes cutting a loss early is the winning move' },
    ],
    lesson: {
      title: 'Theta — The Silent Killer',
      emoji: '⏳',
      body: 'Every day that passes, options lose value — even if the stock doesn\'t move. This is called "theta decay" or "time decay." The closer to expiration, the faster it decays. Option sellers LOVE theta. Option buyers must fight it.',
      keyPoints: [
        'Theta = daily dollar loss from time alone',
        'Theta accelerates in the final 30 days before expiry',
        'ATM options have the highest theta decay',
        'Sellers collect theta; buyers pay it',
      ],
      formula: 'Option Value = Intrinsic Value + Time Value (decays to 0 at expiry)',
    },
    completionTip: 'This is why experienced traders often SELL options rather than buy them — time is on the seller\'s side.',
  },

  // ── WORLD 2: The Greeks ───────────────────────────────────────────────────
  {
    id: 'w2m1',
    world: 2, index: 1,
    title: 'Delta Force',
    subtitle: 'Use delta to predict P&L before it happens',
    xpReward: 250,
    scenario: {
      ticker: 'MSFT',
      startPrice: 415,
      volatility: 0.25,
      riskFreeRate: 0.05,
      daysToExpiry: 45,
      regime: 'bull',
      regimeMu: 0.30,
      timeAccel: 1.5,
      ivSkew: 0.02,
    },
    objectives: [
      { id: 'buy_atm', text: 'Buy an ATM call (delta near 0.50)', hint: 'The ATM strike is highlighted in the chain' },
      { id: 'predict', text: 'For every $10 MSFT moves, your call gains ~delta×10×100', hint: 'Watch your P&L match the delta prediction' },
      { id: 'profit_200', text: 'Profit $300+', hint: 'MSFT is on a bull run — let delta work for you' },
    ],
    lesson: {
      title: 'Delta — Your Speed Gauge',
      emoji: '∆',
      body: 'Delta measures how much an option\'s price changes per $1 move in the stock. A delta of 0.50 means if the stock goes up $1, your call gains $0.50 (×100 per contract = $50). Delta also approximates the probability of expiring ITM.',
      keyPoints: [
        'Call deltas: 0 to +1 | Put deltas: -1 to 0',
        'ATM options have delta ≈ 0.50',
        'Deep ITM calls: delta ≈ 1.0 (moves dollar-for-dollar)',
        'Delta changes as stock moves — tracked by Gamma',
      ],
      formula: 'P&L Change ≈ Delta × (Stock Move) × 100 shares',
    },
    completionTip: 'Delta is the most important Greek. Master it and you understand how your option responds to stock movement.',
  },
  {
    id: 'w2m2',
    world: 2, index: 2,
    title: 'Vega Storm',
    subtitle: 'Trade the volatility spike around earnings',
    xpReward: 300,
    scenario: {
      ticker: 'NVDA',
      startPrice: 875,
      volatility: 0.75,
      riskFreeRate: 0.05,
      daysToExpiry: 7,
      regime: 'volatile',
      regimeMu: 0.10,
      timeAccel: 2,
      ivSkew: 0.10,
    },
    objectives: [
      { id: 'buy_before_move', text: 'Buy an option before the big move', hint: 'High IV = expensive options, but earnings moves can be huge' },
      { id: 'watch_iv_change', text: 'Observe IV crush (IV drops after earnings)', hint: 'IV drops sharply right after the earnings event' },
      { id: 'manage_position', text: 'Exit within 2 days of the move', hint: 'IV crush can destroy gains even if you called the direction right' },
    ],
    lesson: {
      title: 'Vega — The Volatility Bet',
      emoji: '🌪️',
      body: 'Vega measures how much an option\'s price changes per 1% change in implied volatility (IV). Before earnings, IV is high. After earnings, IV "crushes" — often costing option buyers dearly even if they get the direction right.',
      keyPoints: [
        'High IV = expensive options (good for sellers)',
        'Low IV = cheap options (good for buyers)',
        'IV Crush: IV drops sharply after earnings/events',
        'Vega is highest for ATM options with lots of time left',
      ],
      formula: 'P&L from IV = Vega × (IV Change in %) × 100',
    },
    completionTip: 'Experienced traders often SELL straddles before earnings to collect IV premium, betting IV will crush.',
  },
  {
    id: 'w2m3',
    world: 2, index: 3,
    title: 'Gamma Scalper',
    subtitle: 'Exploit gamma by delta-hedging a long straddle',
    xpReward: 350,
    scenario: {
      ticker: 'SPY',
      startPrice: 520,
      volatility: 0.18,
      riskFreeRate: 0.05,
      daysToExpiry: 5,
      regime: 'volatile',
      regimeMu: 0.05,
      timeAccel: 2,
      ivSkew: 0.04,
    },
    objectives: [
      { id: 'buy_call_put', text: 'Buy both a call AND a put at the same strike', hint: 'This is a straddle — you profit from big moves in either direction' },
      { id: 'delta_neutral', text: 'Keep total delta between -0.10 and +0.10', hint: 'Your straddle is roughly delta-neutral at the start' },
      { id: 'gamma_profit', text: 'Profit $200+ from market swings', hint: 'As the market swings, your gamma generates P&L' },
    ],
    lesson: {
      title: 'Gamma — Acceleration of Delta',
      emoji: '⚡',
      body: 'Gamma is the rate of change of delta. High gamma means delta shifts rapidly as the stock moves — good for option buyers who want accelerating gains. It\'s highest for ATM options near expiration.',
      keyPoints: [
        'Long gamma = you want big moves (you own options)',
        'Short gamma = you want things to stay still (you sold options)',
        'Gamma scalping: buy straddle, hedge delta as it moves',
        'Near expiry, gamma explodes — "gamma squeeze" territory',
      ],
      formula: 'New Delta ≈ Old Delta + Gamma × (Stock Move)',
    },
    completionTip: 'Market makers gamma-scalp all day. It\'s how they profit from volatility while staying hedged.',
  },

  // ── WORLD 3: Strategies ───────────────────────────────────────────────────
  {
    id: 'w3m1',
    world: 3, index: 1,
    title: 'Bull Call Spread',
    subtitle: 'Cap your risk with a vertical spread',
    xpReward: 400,
    scenario: {
      ticker: 'GOOGL',
      startPrice: 178,
      volatility: 0.28,
      riskFreeRate: 0.05,
      daysToExpiry: 30,
      regime: 'bull',
      regimeMu: 0.35,
      timeAccel: 1.5,
      ivSkew: 0.03,
    },
    objectives: [
      { id: 'buy_lower_call', text: 'Buy a call at a lower strike (closer to ATM)', hint: 'Start with the call closest to current price' },
      { id: 'sell_higher_call', text: 'Sell a call at a higher strike', hint: 'Selling the higher call reduces your cost and caps your max gain' },
      { id: 'spread_profit', text: 'Profit from the spread as GOOGL rallies', hint: 'Max profit is (spread width − net premium) × 100' },
    ],
    lesson: {
      title: 'Bull Call Spread',
      emoji: '📊',
      body: 'Instead of buying a naked call (expensive), buy a lower strike call and SELL a higher strike call. The short call pays for part of your long call, reducing cost and risk. Trade-off: capped upside.',
      keyPoints: [
        'Buy lower strike call + Sell higher strike call',
        'Net debit = cost of long call − credit from short call',
        'Max profit = (Strike Difference − Net Debit) × 100',
        'Max loss = net premium paid',
        'Requires a moderate move up, not a huge move',
      ],
      formula: 'Max Profit = (K2 − K1 − Net Premium) × 100 contracts',
    },
    completionTip: 'Spreads are how pros trade directional plays while controlling risk. Less reward, but more consistent.',
  },
  {
    id: 'w3m2',
    world: 3, index: 2,
    title: 'Earnings Straddle',
    subtitle: 'Profit from a big move in either direction',
    xpReward: 425,
    scenario: {
      ticker: 'META',
      startPrice: 520,
      volatility: 0.65,
      riskFreeRate: 0.05,
      daysToExpiry: 3,
      regime: 'volatile',
      regimeMu: 0.05,
      timeAccel: 2.5,
      ivSkew: 0.06,
    },
    objectives: [
      { id: 'buy_straddle', text: 'Buy an ATM call AND an ATM put at the same strike', hint: 'Both options at the same strike = straddle' },
      { id: 'big_move', text: 'Profit when META makes a ±10% move', hint: 'The combined straddle gains value on big moves in either direction' },
      { id: 'close_winner', text: 'Close the winning leg and exit', hint: 'After the move, close both legs to lock in profit' },
    ],
    lesson: {
      title: 'Straddle — The Direction-Neutral Play',
      emoji: '↕️',
      body: 'A straddle is buying both a call AND a put at the same strike. You don\'t care which way the stock moves — you just need it to move big enough to cover both premiums. Classic earnings play when you expect a huge move but don\'t know the direction.',
      keyPoints: [
        'Long straddle = buy call + buy put, same strike, same expiry',
        'Profit if stock moves more than combined premium',
        'Breakeven: Strike ± Total Premium Paid',
        'Loses if stock stays flat (theta kills both options)',
        'IV crush after earnings is the main risk',
      ],
      formula: 'Breakeven = Strike ± (Call Premium + Put Premium)',
    },
    completionTip: 'The tricky part: you need the stock to move MORE than the IV implies. If the market expects a 10% move and it only moves 8%, you could still lose.',
  },
  {
    id: 'w3m3',
    world: 3, index: 3,
    title: 'Iron Condor',
    subtitle: 'Collect premium in a range-bound market',
    xpReward: 500,
    scenario: {
      ticker: 'SPY',
      startPrice: 522,
      volatility: 0.15,
      riskFreeRate: 0.05,
      daysToExpiry: 21,
      regime: 'sideways',
      regimeMu: 0.04,
      timeAccel: 2,
      ivSkew: 0.05,
    },
    objectives: [
      { id: 'sell_put_spread', text: 'Sell a put spread (sell OTM put, buy lower put)', hint: 'Collect premium from the put side — defined risk' },
      { id: 'sell_call_spread', text: 'Sell a call spread (sell OTM call, buy higher call)', hint: 'Collect premium from the call side' },
      { id: 'condor_profit', text: 'Profit from both spreads expiring worthless', hint: 'If SPY stays in a range, all 4 options expire and you keep all premium' },
    ],
    lesson: {
      title: 'Iron Condor — The Premium Collector',
      emoji: '🦅',
      body: 'An Iron Condor = selling an OTM put spread + selling an OTM call spread. You collect premium upfront and profit if the stock stays within your "wings." It\'s a high-probability strategy with defined risk on both sides.',
      keyPoints: [
        'Sell OTM call + Buy higher OTM call (call spread)',
        'Sell OTM put + Buy lower OTM put (put spread)',
        'Max profit = net premium collected if stock stays in range',
        'Max loss = spread width − premium, if stock breaks out',
        'High probability but asymmetric risk/reward',
      ],
      formula: 'Max Profit = Net Premium | Max Loss = Spread Width − Net Premium',
    },
    completionTip: 'Iron Condors work best in low-vol environments. Pros adjust the wings when the market threatens one side ("rolling" the condor).',
  },

  // ── WORLD 4: Pro Trader ───────────────────────────────────────────────────
  {
    id: 'w4m1',
    world: 4, index: 1,
    title: 'Covered Call Machine',
    subtitle: 'Generate weekly income from stocks you own',
    xpReward: 600,
    scenario: {
      ticker: 'ABBV',
      startPrice: 168,
      volatility: 0.20,
      riskFreeRate: 0.05,
      daysToExpiry: 14,
      regime: 'sideways',
      regimeMu: 0.08,
      timeAccel: 2,
      ivSkew: 0.03,
    },
    objectives: [
      { id: 'own_stock', text: 'Start with 100 shares of stock (pre-loaded)', hint: 'You own 100 shares — now use them to generate income' },
      { id: 'sell_call', text: 'Sell 1 OTM call against your shares', hint: 'Sell a call 5-10% above current price' },
      { id: 'collect_premium', text: 'Collect $200+ in premium income', hint: 'As time passes, the call decays — you keep the premium' },
      { id: 'manage', text: 'Close or let expire without assignment', hint: 'If stock stays below strike, the call expires worthless — yours to keep' },
    ],
    lesson: {
      title: 'Covered Call — Income on Autopilot',
      emoji: '💰',
      body: 'If you own 100 shares, you can sell a call option against them. You collect premium immediately. If the stock stays below your strike, the call expires and you keep the premium — then repeat. If the stock rockets past your strike, your shares get "called away" but you still profit.',
      keyPoints: [
        'Own 100 shares → sell 1 call (the "cover")',
        'Collect immediate premium income',
        'Reduces your cost basis over time',
        'Upside capped at the strike price',
        'Repeat monthly/weekly = powerful income strategy',
      ],
      formula: 'Monthly Yield ≈ Premium / Stock Price × 100%',
    },
    completionTip: 'Dividend investors use covered calls to earn EXTRA income on top of dividends. The "wheel strategy" takes this further.',
  },
  {
    id: 'w4m2',
    world: 4, index: 2,
    title: 'Portfolio Hedge',
    subtitle: 'Protect your portfolio with protective puts',
    xpReward: 650,
    scenario: {
      ticker: 'QQQ',
      startPrice: 468,
      volatility: 0.22,
      riskFreeRate: 0.05,
      daysToExpiry: 60,
      regime: 'bear',
      regimeMu: -0.35,
      timeAccel: 1.5,
      ivSkew: 0.07,
    },
    objectives: [
      { id: 'assess_risk', text: 'Recognize a downtrend starting', hint: 'Watch the chart — the bears are attacking' },
      { id: 'buy_hedge', text: 'Buy protective puts to hedge downside', hint: 'Buy puts at or slightly below current price' },
      { id: 'limit_loss', text: 'Limit portfolio drawdown to under 5%', hint: 'Your puts should offset stock losses' },
      { id: 'close_hedge', text: 'Sell your puts at the bottom for profit', hint: 'Puts gain value as QQQ drops — close when satisfied' },
    ],
    lesson: {
      title: 'Protective Put — Portfolio Insurance',
      emoji: '🛡️',
      body: 'A protective put is like buying insurance on your portfolio. You pay a premium, and if the market crashes, your puts skyrocket in value, offsetting your stock losses. Most institutional funds use some form of protective puts (or collars) to manage tail risk.',
      keyPoints: [
        'Own stock + buy put = "synthetic long call"',
        'Defines your maximum loss = strike − premium paid',
        'Cost of insurance: ongoing premium (like car insurance)',
        'Use longer-dated puts for cheaper annualized cost',
        'The VIX measures the "price" of S&P 500 insurance',
      ],
      formula: 'Max Loss = (Stock Price − Strike) + Premium Paid',
    },
    completionTip: 'Warren Buffett famously said derivatives are "weapons of mass destruction" — but even Berkshire uses options as part of their strategy.',
  },
]

export interface Achievement {
  id: string
  title: string
  description: string
  emoji: string
  xpBonus: number
  condition: string  // description of what triggers it
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_trade', title: 'First Trade', description: 'Execute your first options trade', emoji: '🎯', xpBonus: 50, condition: 'first_trade' },
  { id: 'first_profit', title: 'In The Green', description: 'Close a position with a profit', emoji: '💚', xpBonus: 75, condition: 'first_profit' },
  { id: 'century', title: 'Century Mark', description: 'Make $100 profit on a single trade', emoji: '💯', xpBonus: 100, condition: 'profit_100' },
  { id: 'millionaire', title: 'Options Millionaire', description: 'Portfolio reaches $15,000', emoji: '💰', xpBonus: 500, condition: 'portfolio_15000' },
  { id: 'greeks_master', title: 'Greeks Master', description: 'Complete all World 2 missions', emoji: '⚡', xpBonus: 200, condition: 'world2_complete' },
  { id: 'iron_hands', title: 'Iron Hands', description: 'Hold an option through 50% drawdown and recover', emoji: '🦾', xpBonus: 150, condition: 'iron_hands' },
  { id: 'speed_trader', title: 'Speed Trader', description: 'Complete a mission in under 30 seconds', emoji: '⚡', xpBonus: 100, condition: 'speed_30' },
  { id: 'no_loss', title: 'Perfect Run', description: 'Complete 3 missions in a row without a losing trade', emoji: '🎖️', xpBonus: 250, condition: 'perfect_3' },
  { id: 'condor_king', title: 'Condor King', description: 'Complete the Iron Condor mission', emoji: '🦅', xpBonus: 200, condition: 'condor_complete' },
  { id: 'world4_complete', title: 'Pro Trader', description: 'Complete all 11 missions', emoji: '🏆', xpBonus: 1000, condition: 'all_complete' },
]

export const XP_LEVELS = [
  { level: 1, xpRequired: 0, title: 'Novice' },
  { level: 2, xpRequired: 200, title: 'Apprentice' },
  { level: 3, xpRequired: 500, title: 'Trader' },
  { level: 4, xpRequired: 1000, title: 'Analyst' },
  { level: 5, xpRequired: 1800, title: 'Strategist' },
  { level: 6, xpRequired: 2800, title: 'Expert' },
  { level: 7, xpRequired: 4000, title: 'Master' },
  { level: 8, xpRequired: 5500, title: 'Pro Trader' },
  { level: 9, xpRequired: 7500, title: 'Options Wizard' },
  { level: 10, xpRequired: 10000, title: 'Wall Street Elite' },
]

export function getLevel(xp: number): { level: number; title: string; nextLevelXp: number; progress: number } {
  let current = XP_LEVELS[0]
  let next = XP_LEVELS[1]
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= XP_LEVELS[i].xpRequired) {
      current = XP_LEVELS[i]
      next = XP_LEVELS[Math.min(i + 1, XP_LEVELS.length - 1)]
      break
    }
  }
  const progress = current.level === next.level
    ? 100
    : ((xp - current.xpRequired) / (next.xpRequired - current.xpRequired)) * 100
  return { level: current.level, title: current.title, nextLevelXp: next.xpRequired, progress }
}
