export type Piece = {
  id: string
  name: string
  qty: number
  who: string
  out: boolean
}

export type AppState = {
  pieces: Piece[]
}

export function uid(): string {
  return crypto.randomUUID()
}

export function emptyState(): AppState {
  return { pieces: [] }
}

export function isNonempty(state: AppState): boolean {
  return state.pieces.length > 0
}
