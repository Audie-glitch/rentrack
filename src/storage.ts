import { emptyState, type AppState, type Piece } from './types'
import { sampleState } from './sample'

export const STORAGE_KEY = 'rentrack-v1'

function isPiece(value: unknown): value is Piece {
  if (!value || typeof value !== 'object') return false
  const p = value as Piece
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    Number.isFinite(p.qty) &&
    typeof p.who === 'string' &&
    typeof p.out === 'boolean'
  )
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return sampleState()
    const parsed = JSON.parse(raw) as AppState
    if (!Array.isArray(parsed.pieces) || !parsed.pieces.every(isPiece)) return sampleState()
    return { pieces: parsed.pieces }
  } catch {
    return sampleState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export { emptyState }
