'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { blackScholes, gbmStep, generateCandle, OptionGreeks } from '../../lib/blackScholes'
import { MISSIONS, WORLDS, ACHIEVEMENTS, getLevel, Mission } from '../../lib/gameData'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Candle { open: number; high: number; low: number; close: number; day: number }
interface Position {
  id: string
  type: 'call' | 'put'
  strike: number
  qty: number        // positive = long, negative = short
  entryPrice: number
  entryDay: number
  contractsTTE: number  // DTE at entry
}
interface Trade { pnl: number; missionId: string; timestamp: number }
interface GameSave {
  xp: number
  completedMissions: string[]
  achievements: string[]
  trades: Trade[]
  cash: number
}

interface StrikeRow {
  strike: number
  call: OptionGreeks
  put: OptionGreeks
  callIv: number
  putIv: number
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals)
}

function fmtMoney(n: number): string {
  const abs = Math.abs(n)
  const s = abs >= 1000 ? `$${(abs / 1000).toFixed(1)}k` : `$${abs.toFixed(0)}`
  return n < 0 ? `-${s}` : s
}

function fmtPct(n: number): string {
  return `${n >= 0 ? '+' : ''}${(n * 100).toFixed(1)}%`
}

const GREEN = '#00e87a'
const RED = '#ff3b6d'
const GOLD = '#f59e0b'
const CYAN = '#06b6d4'
const PURPLE = '#8b5cf6'

function pnlColor(pnl: number): string {
  return pnl >= 0 ? GREEN : RED
}

function loadSave(): GameSave {
  if (typeof window === 'undefined') return { xp: 0, completedMissions: [], achievements: [], trades: [], cash: 10000 }
  try {
    const raw = localStorage.getItem('optgame_v1')
    if (raw) return JSON.parse(raw)
  } catch {}
  return { xp: 0, completedMissions: [], achievements: [], trades: [], cash: 10000 }
}

function writeSave(save: GameSave) {
  if (typeof window === 'undefined') return
  localStorage.setItem('optgame_v1', JSON.stringify(save))
}

// ─── Canvas Chart ────────────────────────────────────────────────────────────

function PriceChart({ candles, currentPrice, strikes }: {
  candles: Candle[]
  currentPrice: number
  strikes: number[]
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const pad = { top: 10, bottom: 30, left: 8, right: 52 }
    const chartW = W - pad.left - pad.right
    const chartH = H - pad.top - pad.bottom

    ctx.clearRect(0, 0, W, H)

    // Background
    ctx.fillStyle = '#050b1a'
    ctx.fillRect(0, 0, W, H)

    if (candles.length < 2) {
      ctx.fillStyle = '#8892b0'
      ctx.font = '12px monospace'
      ctx.textAlign = 'center'
      ctx.fillText('Market Opening...', W / 2, H / 2)
      return
    }

    const prices = candles.flatMap(c => [c.high, c.low])
    const minP = Math.min(...prices) * 0.998
    const maxP = Math.max(...prices) * 1.002
    const range = maxP - minP

    const toY = (p: number) => pad.top + chartH * (1 - (p - minP) / range)
    const toX = (i: number) => pad.left + (i / (candles.length - 1)) * chartW

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * chartH
      ctx.beginPath()
      ctx.moveTo(pad.left, y)
      ctx.lineTo(W - pad.right, y)
      ctx.stroke()
      const price = maxP - (i / 4) * range
      ctx.fillStyle = '#4a5568'
      ctx.font = '9px monospace'
      ctx.textAlign = 'left'
      ctx.fillText(fmt(price, 0), W - pad.right + 2, y + 3)
    }

    // Strike price lines
    strikes.forEach(strike => {
      if (strike < minP || strike > maxP) return
      const y = toY(strike)
      ctx.strokeStyle = 'rgba(250,204,21,0.25)'
      ctx.setLineDash([3, 4])
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(pad.left, y)
      ctx.lineTo(W - pad.right, y)
      ctx.stroke()
      ctx.setLineDash([])
    })

    // Gradient fill under line chart
    const grad = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom)
    grad.addColorStop(0, 'rgba(0,232,122,0.18)')
    grad.addColorStop(1, 'rgba(0,232,122,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    candles.forEach((c, i) => {
      const x = toX(i)
      const y = toY(c.close)
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.lineTo(toX(candles.length - 1), H - pad.bottom)
    ctx.lineTo(pad.left, H - pad.bottom)
    ctx.closePath()
    ctx.fill()

    // Price line
    ctx.strokeStyle = GREEN
    ctx.lineWidth = 1.5
    ctx.setLineDash([])
    ctx.beginPath()
    candles.forEach((c, i) => {
      const x = toX(i)
      const y = toY(c.close)
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Current price indicator
    const lastY = toY(currentPrice)
    ctx.strokeStyle = GREEN
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(pad.left, lastY)
    ctx.lineTo(W - pad.right, lastY)
    ctx.stroke()
    ctx.setLineDash([])

    // Price label
    ctx.fillStyle = GREEN
    ctx.fillRect(W - pad.right + 1, lastY - 8, pad.right - 1, 16)
    ctx.fillStyle = '#050b1a'
    ctx.font = 'bold 9px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(fmt(currentPrice, 1), W - pad.right / 2 + 1, lastY + 3)

    // Day labels
    if (candles.length > 1) {
      ctx.fillStyle = '#4a5568'
      ctx.font = '9px monospace'
      ctx.textAlign = 'center'
      const step = Math.max(1, Math.floor(candles.length / 5))
      candles.forEach((c, i) => {
        if (i % step === 0) {
          ctx.fillText(`D${c.day}`, toX(i), H - 6)
        }
      })
    }
  }, [candles, currentPrice, strikes])

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={160}
      className="w-full rounded-lg"
      style={{ imageRendering: 'crisp-edges' }}
    />
  )
}

// ─── Options Chain ────────────────────────────────────────────────────────────

function OptionsChain({ rows, spotPrice, onBuy, onSell, positions }: {
  rows: StrikeRow[]
  spotPrice: number
  onBuy: (strike: number, type: 'call' | 'put') => void
  onSell: (strike: number, type: 'call' | 'put') => void
  positions: Position[]
}) {
  const hasPos = (strike: number, type: 'call' | 'put') =>
    positions.some(p => p.strike === strike && p.type === type)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ color: '#8892b0' }}>
            <th className="text-right py-1 px-1">CALL $</th>
            <th className="text-right py-1 px-1">Δ</th>
            <th className="text-right py-1 px-1">IV%</th>
            <th
              className="text-center py-1 px-2 font-bold text-xs"
              style={{ color: GOLD }}
            >STRIKE</th>
            <th className="text-left py-1 px-1">IV%</th>
            <th className="text-left py-1 px-1">Δ</th>
            <th className="text-left py-1 px-1">PUT $</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const isATM = Math.abs(row.strike - spotPrice) < spotPrice * 0.025
            const isITMcall = row.strike < spotPrice
            const isITMput = row.strike > spotPrice
            const hasCall = hasPos(row.strike, 'call')
            const hasPut = hasPos(row.strike, 'put')

            return (
              <tr
                key={row.strike}
                style={{
                  background: isATM
                    ? 'rgba(250,204,21,0.06)'
                    : isITMcall
                    ? 'rgba(0,232,122,0.03)'
                    : 'transparent',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                {/* Call side */}
                <td className="text-right py-1.5 px-1 font-mono" style={{ color: isITMcall ? GREEN : '#e2e8f0' }}>
                  <button
                    onClick={() => onBuy(row.strike, 'call')}
                    className="hover:underline transition-colors rounded px-1"
                    style={{ color: isITMcall ? GREEN : '#e2e8f0' }}
                  >
                    {fmt(row.call.price)}
                    {hasCall && <span className="ml-0.5" style={{ color: GOLD }}>●</span>}
                  </button>
                </td>
                <td className="text-right py-1.5 px-1 font-mono" style={{ color: '#64748b' }}>
                  {fmt(row.call.delta, 2)}
                </td>
                <td className="text-right py-1.5 px-1 font-mono" style={{ color: CYAN }}>
                  {(row.callIv * 100).toFixed(0)}
                </td>

                {/* Strike */}
                <td className="text-center py-1.5 px-2 font-bold font-mono" style={{ color: isATM ? GOLD : '#94a3b8' }}>
                  {row.strike}
                  {isATM && <span className="ml-1 text-[9px]" style={{ color: GOLD }}>ATM</span>}
                </td>

                {/* Put side */}
                <td className="text-left py-1.5 px-1 font-mono" style={{ color: CYAN }}>
                  {(row.putIv * 100).toFixed(0)}
                </td>
                <td className="text-left py-1.5 px-1 font-mono" style={{ color: '#64748b' }}>
                  {fmt(row.put.delta, 2)}
                </td>
                <td className="text-left py-1.5 px-1 font-mono" style={{ color: isITMput ? RED : '#e2e8f0' }}>
                  <button
                    onClick={() => onBuy(row.strike, 'put')}
                    className="hover:underline transition-colors rounded px-1"
                    style={{ color: isITMput ? RED : '#e2e8f0' }}
                  >
                    {fmt(row.put.price)}
                    {hasPut && <span className="ml-0.5" style={{ color: GOLD }}>●</span>}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ─── Position Panel ───────────────────────────────────────────────────────────

function PositionPanel({ positions, rows, currentPrice, dte, onClose }: {
  positions: Position[]
  rows: StrikeRow[]
  currentPrice: number
  dte: number
  onClose: (id: string) => void
}) {
  if (positions.length === 0) {
    return (
      <div className="text-center py-4" style={{ color: '#4a5568' }}>
        <p className="text-xs">No open positions</p>
        <p className="text-[10px] mt-1">Click a price in the chain to buy</p>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      {positions.map(pos => {
        const row = rows.find(r => r.strike === pos.strike)
        const currentOptPrice = row ? (pos.type === 'call' ? row.call.price : row.put.price) : 0
        const pnl = (currentOptPrice - pos.entryPrice) * Math.abs(pos.qty) * 100 * Math.sign(pos.qty)
        const pnlPct = (currentOptPrice / pos.entryPrice - 1) * Math.sign(pos.qty)

        return (
          <motion.div
            key={pos.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex items-center justify-between rounded-lg px-2.5 py-2"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded"
                style={{
                  background: pos.type === 'call' ? 'rgba(0,232,122,0.15)' : 'rgba(255,59,109,0.15)',
                  color: pos.type === 'call' ? GREEN : RED,
                }}
              >
                {pos.qty > 0 ? 'LONG' : 'SHORT'} {pos.type.toUpperCase()}
              </span>
              <span className="text-xs font-mono" style={{ color: '#94a3b8' }}>
                ${pos.strike} × {Math.abs(pos.qty)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold font-mono" style={{ color: pnlColor(pnl) }}>
                  {pnl >= 0 ? '+' : ''}{fmtMoney(pnl)}
                </div>
                <div className="text-[10px] font-mono" style={{ color: pnlColor(pnlPct) }}>
                  {fmtPct(pnlPct)}
                </div>
              </div>
              <button
                onClick={() => onClose(pos.id)}
                className="text-[10px] px-2 py-1 rounded font-bold transition-all"
                style={{ background: 'rgba(255,59,109,0.15)', color: RED, border: `1px solid rgba(255,59,109,0.3)` }}
              >
                CLOSE
              </button>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

// ─── Greeks Panel ─────────────────────────────────────────────────────────────

function GreeksPanel({ greeks, type }: { greeks: OptionGreeks | null; type: 'call' | 'put' }) {
  if (!greeks) {
    return (
      <div className="text-center py-2 text-xs" style={{ color: '#4a5568' }}>
        Select an option to see Greeks
      </div>
    )
  }

  const items = [
    { name: 'Δ Delta', value: fmt(greeks.delta, 3), desc: 'Price sensitivity per $1 move', color: GREEN, bar: Math.abs(greeks.delta) },
    { name: 'Γ Gamma', value: fmt(greeks.gamma, 4), desc: 'Delta change per $1 move', color: CYAN, bar: Math.min(greeks.gamma * 100, 1) },
    { name: 'Θ Theta', value: fmt(greeks.theta, 3), desc: 'Daily time decay ($/day)', color: RED, bar: Math.min(Math.abs(greeks.theta) * 20, 1) },
    { name: 'ν Vega', value: fmt(greeks.vega, 3), desc: 'Sensitivity to 1% IV change', color: PURPLE, bar: Math.min(greeks.vega * 5, 1) },
  ]

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map(item => (
        <div
          key={item.name}
          className="rounded-lg p-2"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold" style={{ color: item.color }}>{item.name}</span>
            <span className="text-xs font-mono font-bold" style={{ color: '#e2e8f0' }}>{item.value}</span>
          </div>
          <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: item.color }}
              animate={{ width: `${Math.max(item.bar * 100, 2)}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-[9px] mt-1" style={{ color: '#4a5568' }}>{item.desc}</p>
        </div>
      ))}
    </div>
  )
}

// ─── Achievement Toast ────────────────────────────────────────────────────────

function AchievementToast({ achievement, onDone }: {
  achievement: { emoji: string; title: string; xpBonus: number } | null
  onDone: () => void
}) {
  useEffect(() => {
    if (achievement) {
      const t = setTimeout(onDone, 3500)
      return () => clearTimeout(t)
    }
  }, [achievement, onDone])

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          className="fixed top-4 right-4 z-50 rounded-xl px-4 py-3 shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #1a0f35, #0d1f3d)', border: `1px solid ${GOLD}`, minWidth: 200 }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{achievement.emoji}</span>
            <div>
              <div className="text-[10px] font-bold" style={{ color: GOLD }}>ACHIEVEMENT UNLOCKED</div>
              <div className="text-sm font-bold text-white">{achievement.title}</div>
              <div className="text-[10px]" style={{ color: PURPLE }}>+{achievement.xpBonus} XP</div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Level Up Modal ───────────────────────────────────────────────────────────

function LevelUpModal({ level, title, onClose }: { level: number; title: string; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: 'spring', damping: 12 }}
        className="text-center p-8 rounded-2xl"
        style={{ background: 'linear-gradient(135deg, #1a0f35, #0d1f3d)', border: `2px solid ${PURPLE}`, minWidth: 280 }}
        onClick={e => e.stopPropagation()}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6 }}
          className="text-6xl mb-4"
        >🎉</motion.div>
        <div className="text-sm font-bold mb-1" style={{ color: PURPLE }}>LEVEL UP!</div>
        <div className="text-4xl font-black text-white mb-1">Level {level}</div>
        <div className="text-lg font-bold mb-4" style={{ color: GOLD }}>{title}</div>
        <button
          onClick={onClose}
          className="px-6 py-2 rounded-xl font-bold text-white transition-all hover:scale-105"
          style={{ background: `linear-gradient(135deg, ${PURPLE}, #a855f7)` }}
        >
          Keep Trading →
        </button>
      </motion.div>
    </motion.div>
  )
}

// ─── Mission Complete Modal ───────────────────────────────────────────────────

function MissionCompleteModal({ mission, totalPnl, xpEarned, onContinue }: {
  mission: Mission
  totalPnl: number
  xpEarned: number
  onContinue: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.90)' }}
    >
      <motion.div
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, #0a1628, #0f2040)', border: `2px solid ${GREEN}` }}
      >
        <div className="text-center mb-4">
          <motion.div
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-5xl mb-2"
          >
            ✅
          </motion.div>
          <div className="text-xs font-bold mb-1" style={{ color: GREEN }}>MISSION COMPLETE</div>
          <div className="text-xl font-black text-white">{mission.title}</div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(0,232,122,0.08)' }}>
            <div className="text-xs" style={{ color: '#8892b0' }}>P&L</div>
            <div className="text-xl font-black font-mono" style={{ color: pnlColor(totalPnl) }}>
              {totalPnl >= 0 ? '+' : ''}{fmtMoney(totalPnl)}
            </div>
          </div>
          <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.08)' }}>
            <div className="text-xs" style={{ color: '#8892b0' }}>XP Earned</div>
            <div className="text-xl font-black font-mono" style={{ color: PURPLE }}>+{xpEarned}</div>
          </div>
        </div>

        <div className="p-3 rounded-xl mb-4" style={{ background: 'rgba(6,182,212,0.06)', border: `1px solid rgba(6,182,212,0.2)` }}>
          <div className="text-[10px] font-bold mb-1" style={{ color: CYAN }}>💡 PRO TIP</div>
          <p className="text-xs" style={{ color: '#94a3b8' }}>{mission.completionTip}</p>
        </div>

        <button
          onClick={onContinue}
          className="w-full py-3 rounded-xl font-bold text-white transition-all hover:scale-105"
          style={{ background: `linear-gradient(135deg, ${GREEN}, #00b060)`, color: '#050b1a' }}
        >
          Continue →
        </button>
      </motion.div>
    </motion.div>
  )
}

// ─── Lesson Modal ──────────────────────────────────────────────────────────────

function LessonModal({ mission, onStart }: { mission: Mission; onStart: () => void }) {
  const worldColor = WORLDS.find(w => w.id === mission.world)?.color ?? PURPLE

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-end justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)' }}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 18 }}
        className="w-full max-w-sm rounded-2xl p-5 mb-4"
        style={{ background: 'linear-gradient(180deg, #0d1421, #080e1c)', border: `2px solid ${worldColor}33` }}
      >
        <div className="text-center mb-4">
          <div className="text-4xl mb-2">{mission.lesson.emoji}</div>
          <div className="text-[10px] font-bold mb-1" style={{ color: worldColor }}>
            WORLD {mission.world} · LESSON {mission.index}
          </div>
          <div className="text-lg font-black text-white">{mission.lesson.title}</div>
        </div>

        <p className="text-xs leading-relaxed mb-4" style={{ color: '#94a3b8' }}>
          {mission.lesson.body}
        </p>

        <div className="mb-4">
          <div className="text-[10px] font-bold mb-2" style={{ color: worldColor }}>KEY POINTS</div>
          <ul className="space-y-1.5">
            {mission.lesson.keyPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-xs" style={{ color: '#e2e8f0' }}>
                <span style={{ color: worldColor, flexShrink: 0 }}>▸</span>
                {pt}
              </li>
            ))}
          </ul>
        </div>

        {mission.lesson.formula && (
          <div className="p-3 rounded-lg mb-4 font-mono text-xs text-center" style={{ background: 'rgba(255,255,255,0.05)', color: GOLD }}>
            {mission.lesson.formula}
          </div>
        )}

        <div className="mb-4">
          <div className="text-[10px] font-bold mb-2" style={{ color: '#8892b0' }}>OBJECTIVES</div>
          {mission.objectives.map((obj, i) => (
            <div key={obj.id} className="flex items-start gap-2 text-xs mb-1.5" style={{ color: '#94a3b8' }}>
              <span className="font-bold" style={{ color: worldColor }}>{i + 1}.</span>
              {obj.text}
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="w-full py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          style={{ background: `linear-gradient(135deg, ${worldColor}, ${worldColor}cc)`, color: '#fff' }}
        >
          Start Trading →
        </button>
      </motion.div>
    </motion.div>
  )
}

// ─── Hub Screen ───────────────────────────────────────────────────────────────

function HubScreen({ save, onSelect, onReset }: {
  save: GameSave
  onSelect: (mission: Mission) => void
  onReset: () => void
}) {
  const levelInfo = getLevel(save.xp)
  const [showReset, setShowReset] = useState(false)

  const worldMissions = WORLDS.map(world => ({
    ...world,
    missions: MISSIONS.filter(m => m.world === world.id),
  }))

  return (
    <div
      className="min-h-screen"
      style={{ background: 'linear-gradient(180deg, #050b1a 0%, #070f22 100%)' }}
    >
      {/* Header */}
      <div className="px-4 pt-8 pb-4">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-2xl font-black text-white">Options Academy</h1>
            <p className="text-xs" style={{ color: '#8892b0' }}>Master options trading, one mission at a time</p>
          </div>
          <button onClick={() => setShowReset(s => !s)} className="text-[10px] p-2 rounded" style={{ color: '#4a5568' }}>⚙</button>
        </div>

        {showReset && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
            <button
              onClick={() => { onReset(); setShowReset(false) }}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{ background: 'rgba(255,59,109,0.15)', color: RED, border: `1px solid rgba(255,59,109,0.3)` }}
            >
              Reset Progress
            </button>
          </motion.div>
        )}

        {/* Player Stats */}
        <div className="mt-4 p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex justify-between items-center mb-3">
            <div>
              <div className="text-xs" style={{ color: '#8892b0' }}>Level {levelInfo.level}</div>
              <div className="text-lg font-black text-white">{levelInfo.title}</div>
            </div>
            <div className="text-right">
              <div className="text-xs" style={{ color: '#8892b0' }}>Total XP</div>
              <div className="text-lg font-black font-mono" style={{ color: PURPLE }}>{save.xp.toLocaleString()}</div>
            </div>
          </div>

          <div className="mb-1 flex justify-between text-[10px]" style={{ color: '#4a5568' }}>
            <span>Level {levelInfo.level}</span>
            <span>{save.xp} / {levelInfo.nextLevelXp} XP</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${PURPLE}, #a855f7)` }}
              animate={{ width: `${Math.min(levelInfo.progress, 100)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="text-center">
              <div className="text-sm font-black font-mono" style={{ color: GREEN }}>{save.completedMissions.length}</div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>MISSIONS</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-black font-mono" style={{ color: GOLD }}>
                {fmtMoney(save.cash - 10000)}
              </div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>TOTAL P&L</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-black font-mono" style={{ color: CYAN }}>{save.achievements.length}</div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>BADGES</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Worlds */}
      <div className="px-4 pb-8 space-y-6">
        {worldMissions.map(world => {
          const completedInWorld = world.missions.filter(m => save.completedMissions.includes(m.id)).length
          const isUnlocked = world.id === 1 || save.completedMissions.length >= (world.id - 1) * 3

          return (
            <div key={world.id}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{world.emoji}</span>
                  <div>
                    <div className="text-xs font-bold text-white">{world.name}</div>
                    <div className="text-[10px]" style={{ color: '#4a5568' }}>{completedInWorld}/{world.missions.length} complete</div>
                  </div>
                </div>
                {!isUnlocked && (
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)', color: '#4a5568' }}>
                    🔒 Locked
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {world.missions.map((mission, idx) => {
                  const isComplete = save.completedMissions.includes(mission.id)
                  const prevComplete = idx === 0 || save.completedMissions.includes(world.missions[idx - 1].id)
                  const isCurrent = isUnlocked && prevComplete && !isComplete
                  const isAccessible = isUnlocked && (idx === 0 || save.completedMissions.includes(world.missions[idx - 1].id))

                  return (
                    <motion.button
                      key={mission.id}
                      onClick={() => isAccessible && onSelect(mission)}
                      whileHover={isAccessible ? { scale: 1.01 } : undefined}
                      whileTap={isAccessible ? { scale: 0.99 } : undefined}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                      style={{
                        background: isComplete
                          ? `rgba(0,232,122,0.06)`
                          : isCurrent
                          ? `rgba(${world.color === '#6366f1' ? '99,102,241' : world.color === '#06b6d4' ? '6,182,212' : world.color === '#f59e0b' ? '245,158,11' : '236,72,153'},0.08)`
                          : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${
                          isComplete
                            ? 'rgba(0,232,122,0.2)'
                            : isCurrent
                            ? `${world.color}44`
                            : 'rgba(255,255,255,0.05)'
                        }`,
                        opacity: isAccessible ? 1 : 0.35,
                        cursor: isAccessible ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                        style={{
                          background: isComplete
                            ? `rgba(0,232,122,0.15)`
                            : isCurrent
                            ? `${world.color}22`
                            : 'rgba(255,255,255,0.05)',
                          color: isComplete ? GREEN : isCurrent ? world.color : '#4a5568',
                        }}
                      >
                        {isComplete ? '✓' : `${mission.world}.${mission.index}`}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white truncate">{mission.title}</div>
                        <div className="text-[10px] truncate" style={{ color: '#64748b' }}>{mission.subtitle}</div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-bold" style={{ color: PURPLE }}>+{mission.xpReward} XP</div>
                        {isCurrent && (
                          <div className="text-[10px]" style={{ color: world.color }}>▶ Play</div>
                        )}
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Trading Screen ───────────────────────────────────────────────────────────

function TradingScreen({ mission, save, onComplete, onBack }: {
  mission: Mission
  save: GameSave
  onComplete: (pnl: number, newSave: GameSave) => void
  onBack: () => void
}) {
  const sc = mission.scenario
  const STRIKE_STEP = sc.startPrice < 50 ? 1 : sc.startPrice < 200 ? 5 : sc.startPrice < 500 ? 10 : 25

  const [price, setPrice] = useState(sc.startPrice)
  const [day, setDay] = useState(0)
  const [dte, setDte] = useState(sc.daysToExpiry)
  const [candles, setCandles] = useState<Candle[]>([{ open: sc.startPrice, high: sc.startPrice, low: sc.startPrice, close: sc.startPrice, day: 0 }])
  const [positions, setPositions] = useState<Position[]>([])
  const [cash, setCash] = useState(save.cash)
  const [realizedPnl, setRealizedPnl] = useState(0)
  const [tradeCount, setTradeCount] = useState(0)
  const [selectedGreeks, setSelectedGreeks] = useState<{ greeks: OptionGreeks; type: 'call' | 'put' } | null>(null)
  const [completedObjectives, setCompletedObjectives] = useState<Set<string>>(new Set())
  const [paused, setPaused] = useState(false)
  const [tradeMsg, setTradeMsg] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'chain' | 'positions' | 'greeks'>('chain')

  const priceRef = useRef(price)
  const dayRef = useRef(day)
  const dteRef = useRef(dte)
  const positionsRef = useRef(positions)
  const pausedRef = useRef(paused)

  priceRef.current = price
  dayRef.current = day
  dteRef.current = dte
  positionsRef.current = positions
  pausedRef.current = paused

  // Generate strikes
  const strikes = useMemo(() => {
    const atm = Math.round(price / STRIKE_STEP) * STRIKE_STEP
    const result: number[] = []
    for (let i = -5; i <= 5; i++) {
      result.push(atm + i * STRIKE_STEP)
    }
    return result
  }, [price, STRIKE_STEP])

  // Build options chain rows
  const rows = useMemo((): StrikeRow[] => {
    const T = Math.max(dte / 365, 0.001)
    return strikes.map(strike => {
      const callIv = sc.volatility + (strike < price ? sc.ivSkew : 0)
      const putIv = sc.volatility + (strike > price ? sc.ivSkew : 0)
      return {
        strike,
        call: blackScholes(price, strike, T, sc.riskFreeRate, callIv, 'call'),
        put: blackScholes(price, strike, T, sc.riskFreeRate, putIv, 'put'),
        callIv,
        putIv,
      }
    })
  }, [price, dte, sc, strikes])

  // Total unrealized P&L
  const unrealizedPnl = useMemo(() => {
    return positions.reduce((sum, pos) => {
      const row = rows.find(r => r.strike === pos.strike)
      if (!row) return sum
      const curPrice = pos.type === 'call' ? row.call.price : row.put.price
      return sum + (curPrice - pos.entryPrice) * Math.abs(pos.qty) * 100 * Math.sign(pos.qty)
    }, 0)
  }, [positions, rows])

  const totalPnl = realizedPnl + unrealizedPnl

  // Check objectives
  useEffect(() => {
    const newCompleted = new Set(completedObjectives)
    const obj = mission.objectives

    // Mission-specific objective checks
    obj.forEach(o => {
      if (newCompleted.has(o.id)) return
      if (o.id === 'buy_call' && positions.some(p => p.type === 'call' && p.qty > 0)) newCompleted.add(o.id)
      if (o.id === 'buy_put' && positions.some(p => p.type === 'put' && p.qty > 0)) newCompleted.add(o.id)
      if (o.id === 'buy_option' && positions.length > 0) newCompleted.add(o.id)
      if (o.id === 'buy_atm' && positions.some(p => p.type === 'call' && Math.abs(p.strike - price) < STRIKE_STEP * 1.5)) newCompleted.add(o.id)
      if ((o.id === 'profit' || o.id === 'profit_put' || o.id === 'profit_200' || o.id === 'spread_profit' || o.id === 'gamma_profit') && totalPnl > 0) newCompleted.add(o.id)
      if (o.id === 'profit_200' && totalPnl >= 200) newCompleted.add(o.id)
      if (o.id === 'spread_profit' && totalPnl > 0 && positions.some(p => p.qty < 0)) newCompleted.add(o.id)
      if (o.id === 'profit_put' && totalPnl >= 200) newCompleted.add(o.id)
      if (o.id === 'gamma_profit' && totalPnl >= 200) newCompleted.add(o.id)
      if (o.id === 'see_decay' && day >= 5) newCompleted.add(o.id)
      if (o.id === 'exit_before_zero') {
        // checked on close
      }
      if (o.id === 'buy_straddle' || o.id === 'buy_call_put') {
        const hasCall = positions.some(p => p.type === 'call' && p.qty > 0)
        const hasPut = positions.some(p => p.type === 'put' && p.qty > 0)
        if (hasCall && hasPut) newCompleted.add(o.id)
      }
      if (o.id === 'big_move' && Math.abs(price - sc.startPrice) / sc.startPrice > 0.08 && totalPnl > 0) newCompleted.add(o.id)
      if (o.id === 'close_winner' && realizedPnl > 0) newCompleted.add(o.id)
      if (o.id === 'buy_lower_call' && positions.some(p => p.type === 'call' && p.qty > 0 && p.strike <= price)) newCompleted.add(o.id)
      if (o.id === 'sell_higher_call' && positions.some(p => p.type === 'call' && p.qty < 0 && p.strike > price)) newCompleted.add(o.id)
      if (o.id === 'sell_put_spread' && positions.filter(p => p.type === 'put').length >= 2) newCompleted.add(o.id)
      if (o.id === 'sell_call_spread' && positions.filter(p => p.type === 'call').length >= 2) newCompleted.add(o.id)
      if (o.id === 'condor_profit' && realizedPnl >= 100) newCompleted.add(o.id)
      if (o.id === 'predict' && positions.some(p => p.type === 'call') && Math.abs(price - sc.startPrice) > 5) newCompleted.add(o.id)
      if (o.id === 'profit_300' && totalPnl >= 300) newCompleted.add(o.id)
      if (o.id === 'watch_iv_change' && day >= 3) newCompleted.add(o.id)
      if (o.id === 'manage_position' && realizedPnl !== 0) newCompleted.add(o.id)
      if (o.id === 'delta_neutral' && positions.length >= 2) newCompleted.add(o.id)
      if (o.id === 'assess_risk' && price < sc.startPrice * 0.97) newCompleted.add(o.id)
      if (o.id === 'buy_hedge' && positions.some(p => p.type === 'put' && p.qty > 0)) newCompleted.add(o.id)
      if (o.id === 'limit_loss') newCompleted.add(o.id) // simplified
      if (o.id === 'close_hedge' && realizedPnl > 0) newCompleted.add(o.id)
      if (o.id === 'own_stock') newCompleted.add(o.id)  // pre-loaded
      if (o.id === 'sell_call' && positions.some(p => p.type === 'call' && p.qty < 0)) newCompleted.add(o.id)
      if (o.id === 'collect_premium' && realizedPnl >= 200) newCompleted.add(o.id)
      if (o.id === 'manage' && realizedPnl !== 0) newCompleted.add(o.id)
    })

    if (newCompleted.size !== completedObjectives.size) {
      setCompletedObjectives(newCompleted)
    }
  }, [positions, totalPnl, day, price, realizedPnl, completedObjectives, mission.objectives, sc.startPrice, STRIKE_STEP])

  const allComplete = completedObjectives.size >= mission.objectives.length

  // Market simulation loop
  useEffect(() => {
    if (allComplete) return
    const interval = setInterval(() => {
      if (pausedRef.current) return
      const dt = sc.timeAccel / 365
      const newPrice = gbmStep(priceRef.current, sc.regimeMu, sc.volatility, dt)
      const candle = generateCandle(priceRef.current, sc.regimeMu, sc.volatility, dt)
      const newDay = dayRef.current + Math.round(sc.timeAccel)
      const newDte = Math.max(dteRef.current - sc.timeAccel, 0)

      setPrice(newPrice)
      setDay(newDay)
      setDte(newDte)
      setCandles(prev => [...prev.slice(-60), { ...candle, close: newPrice, day: newDay }])
    }, 2000)

    return () => clearInterval(interval)
  }, [sc, allComplete])

  const showTradeMsg = (msg: string) => {
    setTradeMsg(msg)
    setTimeout(() => setTradeMsg(null), 2000)
  }

  const buyOption = useCallback((strike: number, type: 'call' | 'put') => {
    const row = rows.find(r => r.strike === strike)
    if (!row) return
    const optPrice = type === 'call' ? row.call.price : row.put.price
    const cost = optPrice * 100
    if (cash < cost) { showTradeMsg('❌ Insufficient funds'); return }

    const pos: Position = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type, strike, qty: 1, entryPrice: optPrice, entryDay: day, contractsTTE: dte,
    }
    setPositions(prev => [...prev, pos])
    setCash(prev => prev - cost)
    setTradeCount(prev => prev + 1)
    const greeks = type === 'call' ? row.call : row.put
    setSelectedGreeks({ greeks, type })
    showTradeMsg(`✅ Bought 1 ${type.toUpperCase()} $${strike} @ $${optPrice.toFixed(2)}`)
  }, [rows, cash, day, dte])

  const sellOption = useCallback((strike: number, type: 'call' | 'put') => {
    const row = rows.find(r => r.strike === strike)
    if (!row) return
    const optPrice = type === 'call' ? row.call.price : row.put.price
    const credit = optPrice * 100
    if (cash < optPrice * 20) { showTradeMsg('❌ Insufficient margin'); return }

    const pos: Position = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type, strike, qty: -1, entryPrice: optPrice, entryDay: day, contractsTTE: dte,
    }
    setPositions(prev => [...prev, pos])
    setCash(prev => prev + credit)
    setTradeCount(prev => prev + 1)
    showTradeMsg(`✅ Sold 1 ${type.toUpperCase()} $${strike} @ $${optPrice.toFixed(2)} (credit)`)
  }, [rows, cash, day, dte])

  const closePosition = useCallback((posId: string) => {
    const pos = positions.find(p => p.id === posId)
    if (!pos) return
    const row = rows.find(r => r.strike === pos.strike)
    if (!row) return
    const curPrice = pos.type === 'call' ? row.call.price : row.put.price
    const pnl = (curPrice - pos.entryPrice) * Math.abs(pos.qty) * 100 * Math.sign(pos.qty)

    setRealizedPnl(prev => prev + pnl)
    setCash(prev => prev + curPrice * Math.abs(pos.qty) * 100 * Math.sign(pos.qty) + pos.entryPrice * Math.abs(pos.qty) * 100 * (pos.qty < 0 ? 1 : -1) + pos.entryPrice * Math.abs(pos.qty) * 100)
    setPositions(prev => prev.filter(p => p.id !== posId))

    const objCopy = new Set(completedObjectives)
    if (pos.qty > 0 && pnl > 0) objCopy.add('profit')
    if (pnl > 0) { objCopy.add('close_winner'); objCopy.add('close_hedge'); objCopy.add('profit_put') }
    if (pnl > -pos.entryPrice * 100 * 0.8) objCopy.add('exit_before_zero')
    setCompletedObjectives(objCopy)

    showTradeMsg(`${pnl >= 0 ? '💚' : '🔴'} Closed: ${pnl >= 0 ? '+' : ''}${fmtMoney(pnl)}`)
  }, [positions, rows, completedObjectives])

  const handleComplete = () => {
    const finalPnl = totalPnl
    const newCash = cash + unrealizedPnl
    const newSave: GameSave = {
      ...save,
      xp: save.xp + mission.xpReward,
      completedMissions: Array.from(new Set([...save.completedMissions, mission.id])),
      cash: newCash,
      trades: [...save.trades, { pnl: finalPnl, missionId: mission.id, timestamp: Date.now() }],
    }
    writeSave(newSave)
    onComplete(finalPnl, newSave)
  }

  const worldColor = WORLDS.find(w => w.id === mission.world)?.color ?? PURPLE
  const priceChange = price - sc.startPrice
  const priceChangePct = priceChange / sc.startPrice

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#050b1a' }}>
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-6 pb-2">
        <button onClick={onBack} className="text-sm px-2 py-1 rounded" style={{ color: '#8892b0' }}>
          ← Hub
        </button>
        <div className="text-center">
          <div className="text-xs font-bold text-white">{mission.title}</div>
          <div className="text-[10px]" style={{ color: worldColor }}>World {mission.world} · Mission {mission.index}</div>
        </div>
        <button
          onClick={() => setPaused(p => !p)}
          className="text-sm px-2 py-1 rounded"
          style={{ color: paused ? GOLD : '#8892b0' }}
        >
          {paused ? '▶' : '⏸'}
        </button>
      </div>

      {/* Ticker Bar */}
      <div className="mx-4 mb-2 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[10px] font-bold" style={{ color: '#8892b0' }}>{sc.ticker}</div>
              <div className="text-xl font-black font-mono text-white">${fmt(price, 2)}</div>
            </div>
            <div>
              <div className="text-sm font-bold font-mono" style={{ color: pnlColor(priceChange) }}>
                {priceChange >= 0 ? '+' : ''}{fmt(priceChange, 2)}
              </div>
              <div className="text-xs font-mono" style={{ color: pnlColor(priceChangePct) }}>
                {fmtPct(priceChangePct)}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex gap-3">
              <div>
                <div className="text-[9px]" style={{ color: '#4a5568' }}>IV</div>
                <div className="text-xs font-mono font-bold" style={{ color: CYAN }}>{(sc.volatility * 100).toFixed(0)}%</div>
              </div>
              <div>
                <div className="text-[9px]" style={{ color: '#4a5568' }}>DTE</div>
                <div className="text-xs font-mono font-bold" style={{ color: dte < 7 ? RED : GOLD }}>{Math.round(dte)}d</div>
              </div>
              <div>
                <div className="text-[9px]" style={{ color: '#4a5568' }}>Day</div>
                <div className="text-xs font-mono font-bold text-white">{day}</div>
              </div>
            </div>
          </div>
        </div>

        {/* P&L Bar */}
        <div className="flex items-center justify-between mt-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex gap-4">
            <div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>Cash</div>
              <div className="text-xs font-mono" style={{ color: '#e2e8f0' }}>{fmtMoney(cash)}</div>
            </div>
            <div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>Unrealized</div>
              <div className="text-xs font-mono font-bold" style={{ color: pnlColor(unrealizedPnl) }}>
                {unrealizedPnl >= 0 ? '+' : ''}{fmtMoney(unrealizedPnl)}
              </div>
            </div>
            <div>
              <div className="text-[9px]" style={{ color: '#4a5568' }}>Realized</div>
              <div className="text-xs font-mono font-bold" style={{ color: pnlColor(realizedPnl) }}>
                {realizedPnl >= 0 ? '+' : ''}{fmtMoney(realizedPnl)}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px]" style={{ color: '#4a5568' }}>Total P&L</div>
            <div className="text-sm font-black font-mono" style={{ color: pnlColor(totalPnl) }}>
              {totalPnl >= 0 ? '+' : ''}{fmtMoney(totalPnl)}
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="mx-4 mb-2 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
        <PriceChart candles={candles} currentPrice={price} strikes={positions.map(p => p.strike)} />
      </div>

      {/* Objectives */}
      <div className="mx-4 mb-2 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] font-bold" style={{ color: worldColor }}>OBJECTIVES</div>
          <div className="text-[10px]" style={{ color: '#4a5568' }}>{completedObjectives.size}/{mission.objectives.length}</div>
        </div>
        <div className="space-y-1">
          {mission.objectives.map(obj => {
            const done = completedObjectives.has(obj.id)
            return (
              <div key={obj.id} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-bold"
                  style={{ background: done ? 'rgba(0,232,122,0.2)' : 'rgba(255,255,255,0.05)', color: done ? GREEN : '#4a5568' }}
                >
                  {done ? '✓' : '○'}
                </div>
                <span className="text-[10px]" style={{ color: done ? GREEN : '#94a3b8', textDecoration: done ? 'line-through' : 'none' }}>
                  {obj.text}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-4 mb-1 flex rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {(['chain', 'positions', 'greeks'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-2 text-[11px] font-bold transition-all"
            style={{
              background: activeTab === tab ? worldColor + '22' : 'transparent',
              color: activeTab === tab ? worldColor : '#4a5568',
              borderBottom: activeTab === tab ? `2px solid ${worldColor}` : '2px solid transparent',
            }}
          >
            {tab === 'chain' ? 'Options Chain' : tab === 'positions' ? `Positions (${positions.length})` : 'Greeks'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mx-4 mb-2 p-3 rounded-xl flex-1" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'chain' && (
            <motion.div key="chain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex gap-2 mb-2">
                <button
                  className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                  style={{ background: 'rgba(0,232,122,0.15)', color: GREEN, border: `1px solid rgba(0,232,122,0.3)` }}
                  onClick={() => {
                    const atm = Math.round(price / STRIKE_STEP) * STRIKE_STEP
                    buyOption(atm, 'call')
                  }}
                >
                  Quick Buy ATM Call
                </button>
                <button
                  className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                  style={{ background: 'rgba(255,59,109,0.15)', color: RED, border: `1px solid rgba(255,59,109,0.3)` }}
                  onClick={() => {
                    const atm = Math.round(price / STRIKE_STEP) * STRIKE_STEP
                    buyOption(atm, 'put')
                  }}
                >
                  Quick Buy ATM Put
                </button>
              </div>
              <div className="text-[10px] mb-2 text-center" style={{ color: '#4a5568' }}>
                Tap a price to buy • Green = ITM call • Red = ITM put • Gold = ATM
              </div>
              <OptionsChain
                rows={rows}
                spotPrice={price}
                onBuy={buyOption}
                onSell={sellOption}
                positions={positions}
              />
              <div className="mt-2">
                <button
                  onClick={() => {
                    const atm = Math.round(price / STRIKE_STEP) * STRIKE_STEP
                    const otmC = atm + STRIKE_STEP
                    const otmP = atm - STRIKE_STEP
                    sellOption(otmC, 'call')
                    sellOption(otmP, 'put')
                  }}
                  className="w-full py-1.5 rounded-lg text-[10px] font-bold"
                  style={{ background: 'rgba(245,158,11,0.1)', color: GOLD, border: `1px solid rgba(245,158,11,0.2)` }}
                >
                  Quick Sell Strangle (OTM call + put)
                </button>
              </div>
            </motion.div>
          )}
          {activeTab === 'positions' && (
            <motion.div key="positions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PositionPanel
                positions={positions}
                rows={rows}
                currentPrice={price}
                dte={dte}
                onClose={closePosition}
              />
            </motion.div>
          )}
          {activeTab === 'greeks' && (
            <motion.div key="greeks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-[10px] mb-2 text-center" style={{ color: '#4a5568' }}>
                {selectedGreeks ? `Showing Greeks for ${selectedGreeks.type.toUpperCase()} option` : 'Buy an option to see its Greeks'}
              </div>
              <GreeksPanel greeks={selectedGreeks?.greeks ?? null} type={selectedGreeks?.type ?? 'call'} />
              {selectedGreeks && (
                <div className="mt-3 p-2 rounded-lg text-[10px]" style={{ background: 'rgba(6,182,212,0.06)', color: '#64748b' }}>
                  <p><span style={{ color: CYAN }}>Delta {fmt(selectedGreeks.greeks.delta, 2)}:</span> For every $1 {sc.ticker} moves, this option changes by ${fmt(Math.abs(selectedGreeks.greeks.delta), 2)} (${fmt(Math.abs(selectedGreeks.greeks.delta) * 100, 0)}/contract)</p>
                  <p className="mt-1"><span style={{ color: RED }}>Theta {fmt(selectedGreeks.greeks.theta, 3)}:</span> You lose ${fmt(Math.abs(selectedGreeks.greeks.theta * 100), 2)}/day just from time passing</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Complete Button */}
      {allComplete && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mb-6"
        >
          <button
            onClick={handleComplete}
            className="w-full py-4 rounded-xl font-black text-base transition-all hover:scale-105 active:scale-95"
            style={{ background: `linear-gradient(135deg, ${GREEN}, #00b060)`, color: '#050b1a' }}
          >
            🎉 Mission Complete! Claim Reward →
          </button>
        </motion.div>
      )}

      {/* Trade Message */}
      <AnimatePresence>
        {tradeMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl text-sm font-bold shadow-2xl z-50"
            style={{ background: '#0d1421', border: '1px solid rgba(255,255,255,0.1)', whiteSpace: 'nowrap' }}
          >
            {tradeMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Paused Overlay */}
      {paused && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-40 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        >
          <div className="text-center">
            <div className="text-4xl mb-2">⏸</div>
            <div className="text-white font-bold">Market Paused</div>
            <div className="text-xs mt-1" style={{ color: '#8892b0' }}>Tap ▶ to resume</div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ─── Main Game Component ──────────────────────────────────────────────────────

type Screen = 'hub' | 'lesson' | 'trading' | 'complete'

export default function OptionsGame() {
  const [save, setSave] = useState<GameSave>(() => loadSave())
  const [screen, setScreen] = useState<Screen>('hub')
  const [activeMission, setActiveMission] = useState<Mission | null>(null)
  const [completedPnl, setCompletedPnl] = useState(0)
  const [pendingAchievement, setPendingAchievement] = useState<typeof ACHIEVEMENTS[number] | null>(null)
  const [showLevelUp, setShowLevelUp] = useState<{ level: number; title: string } | null>(null)

  const selectMission = (mission: Mission) => {
    setActiveMission(mission)
    setScreen('lesson')
  }

  const startMission = () => setScreen('trading')

  const handleMissionComplete = (pnl: number, newSave: GameSave) => {
    setCompletedPnl(pnl)

    // Check level up
    const oldLevel = getLevel(save.xp)
    const newLevel = getLevel(newSave.xp)
    if (newLevel.level > oldLevel.level) {
      setTimeout(() => setShowLevelUp({ level: newLevel.level, title: newLevel.title }), 500)
    }

    // Check achievements
    const earned: string[] = []
    if (!save.achievements.includes('first_trade')) earned.push('first_trade')
    if (pnl > 0 && !save.achievements.includes('first_profit')) earned.push('first_profit')
    if (pnl >= 100 && !save.achievements.includes('century')) earned.push('century')
    if (activeMission?.id === 'w3m3' && !save.achievements.includes('condor_king')) earned.push('condor_king')
    if (newSave.completedMissions.length >= MISSIONS.length && !save.achievements.includes('world4_complete')) earned.push('world4_complete')

    const world2Done = ['w2m1', 'w2m2', 'w2m3'].every(id => newSave.completedMissions.includes(id))
    if (world2Done && !save.achievements.includes('greeks_master')) earned.push('greeks_master')

    const updatedSave = { ...newSave, achievements: Array.from(new Set([...newSave.achievements, ...earned])) }
    setSave(updatedSave)
    writeSave(updatedSave)

    if (earned.length > 0) {
      const ach = ACHIEVEMENTS.find(a => a.id === earned[0])
      if (ach) setPendingAchievement(ach)
    }

    setScreen('complete')
  }

  const handleReset = () => {
    const fresh: GameSave = { xp: 0, completedMissions: [], achievements: [], trades: [], cash: 10000 }
    setSave(fresh)
    writeSave(fresh)
    setScreen('hub')
  }

  return (
    <div className="max-w-md mx-auto relative" style={{ background: '#050b1a', minHeight: '100vh' }}>
      <AnimatePresence mode="wait">
        {screen === 'hub' && (
          <motion.div key="hub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HubScreen save={save} onSelect={selectMission} onReset={handleReset} />
          </motion.div>
        )}
        {screen === 'lesson' && activeMission && (
          <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="min-h-screen" style={{ background: '#050b1a' }}>
              <div className="px-4 pt-8">
                <button onClick={() => setScreen('hub')} className="text-sm mb-4 block" style={{ color: '#8892b0' }}>
                  ← Back to Hub
                </button>
              </div>
              <LessonModal mission={activeMission} onStart={startMission} />
            </div>
          </motion.div>
        )}
        {screen === 'trading' && activeMission && (
          <motion.div key="trading" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <TradingScreen
              mission={activeMission}
              save={save}
              onComplete={handleMissionComplete}
              onBack={() => setScreen('lesson')}
            />
          </motion.div>
        )}
        {screen === 'complete' && activeMission && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="min-h-screen" style={{ background: '#050b1a' }}>
              <MissionCompleteModal
                mission={activeMission}
                totalPnl={completedPnl}
                xpEarned={activeMission.xpReward}
                onContinue={() => setScreen('hub')}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AchievementToast achievement={pendingAchievement} onDone={() => setPendingAchievement(null)} />

      <AnimatePresence>
        {showLevelUp && (
          <LevelUpModal
            level={showLevelUp.level}
            title={showLevelUp.title}
            onClose={() => setShowLevelUp(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
