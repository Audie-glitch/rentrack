import { uid, type AppState, type Piece } from './types'

export function countsOf(state: AppState) {
  const pieces = state.pieces.length
  const out = state.pieces.filter((piece) => piece.out).length
  const back = pieces - out
  return { pieces, out, back }
}

export function headerTotals(counts: { pieces: number; out: number }) {
  return `${counts.pieces} ${counts.pieces === 1 ? 'piece' : 'pieces'} · ${counts.out} out`
}

export function makePiece(name: string, qtyRaw: string, who: string): Piece | null {
  const n = name.trim()
  const qty = Number.parseInt(qtyRaw, 10)
  if (!n || !Number.isFinite(qty) || qty < 1) return null
  return { id: uid(), name: n, qty, who: who.trim(), out: Boolean(who.trim()) }
}

export function addPiece(state: AppState, piece: Piece): AppState {
  return { ...state, pieces: [piece, ...state.pieces] }
}

export function dropPiece(state: AppState, id: string): AppState {
  return { ...state, pieces: state.pieces.filter((piece) => piece.id !== id) }
}

export function toggleOut(state: AppState, id: string): AppState {
  return {
    ...state,
    pieces: state.pieces.map((piece) => {
      if (piece.id !== id) return piece
      const out = !piece.out
      return { ...piece, out, who: out ? piece.who : '' }
    }),
  }
}
