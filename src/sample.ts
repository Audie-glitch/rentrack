import type { AppState } from './types'

export function sampleState(): AppState {
  return {
    pieces: [
      { id: 'rr-table', name: '8ft table', qty: 4, who: '', out: false },
      { id: 'rr-tent', name: 'White tent', qty: 1, who: 'Maya', out: true },
      { id: 'rr-lights', name: 'String lights', qty: 6, who: '', out: false },
    ],
  }
}
