import { useEffect, useMemo, useRef, useState } from 'react'
import { addPiece, countsOf, dropPiece, headerTotals, makePiece, toggleOut } from './engine'
import { sampleState } from './sample'
import { STORAGE_KEY, loadState, saveState } from './storage'
import { emptyState, isNonempty } from './types'
import './App.css'

type Pending = { kind: 'none' } | { kind: 'clear' } | { kind: 'remove'; id: string }
type Notice = { text: string; tone: 'warn' | 'ok' } | null

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#14180f" />
      <rect x="6.4" y="10.2" width="19.2" height="13.6" rx="1.8" fill="#222818" stroke="#9aaa5a" strokeWidth="1.15" />
      <path d="M6.4 16h19.2M16 10.2v13.6M9.4 10.2 16 6.8 22.6 10.2" stroke="#9aaa5a" strokeWidth="1.15" fill="none" />
      <circle cx="22.8" cy="22.6" r="1.5" fill="#e0b060" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [pending, setPending] = useState<Pending>({ kind: 'none' })
  const [notice, setNotice] = useState<Notice>(null)
  const [name, setName] = useState('')
  const [qty, setQty] = useState('1')
  const [who, setWho] = useState('')
  const pendingRef = useRef<Pending>({ kind: 'none' })
  const counts = useMemo(() => countsOf(state), [state])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (pending.kind === 'none') return
    const timer = window.setTimeout(() => {
      pendingRef.current = { kind: 'none' }
      setPending({ kind: 'none' })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function flash(text: string, tone: 'warn' | 'ok' = 'warn') {
    setNotice({ text, tone })
  }

  function resetPending() {
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
  }

  function loadSample() {
    setState(sampleState())
    setName('')
    setQty('1')
    setWho('')
    resetPending()
    flash('Sample rack loaded. 3 pieces · 1 out.', 'ok')
  }

  function requestClear() {
    if (pendingRef.current.kind === 'clear') {
      confirmClear()
      return
    }
    if (!isNonempty(state)) return
    pendingRef.current = { kind: 'clear' }
    setPending({ kind: 'clear' })
    flash('Click Empty rack to clear.')
  }

  function confirmClear(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event?.preventDefault?.()
    event?.stopPropagation?.()
    setState(emptyState())
    setName('')
    setQty('1')
    setWho('')
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
    flash('Rack emptied.', 'ok')
  }

  function requestRemove(id: string) {
    if (pendingRef.current.kind === 'remove' && pendingRef.current.id === id) {
      setState((prev) => dropPiece(prev, id))
      resetPending()
      return
    }
    pendingRef.current = { kind: 'remove', id }
    setPending({ kind: 'remove', id })
  }

  function submitPiece() {
    const piece = makePiece(name, qty, who)
    if (!piece) {
      flash('Name the piece and a quantity.')
      return
    }
    setState((prev) => addPiece(prev, piece))
    setName('')
    setWho('')
    flash('On the rack.', 'ok')
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <h1>RentRack</h1>
            <p className="tag">What&apos;s out. What&apos;s back.</p>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="ghost" data-testid="sample" onClick={loadSample}>
            Sample
          </button>
          <button
            type="button"
            className="ghost danger"
            data-testid="clear"
            disabled={!isNonempty(state)}
            onClick={requestClear}
          >
            Clear
          </button>
        </div>
      </header>

      {pending.kind === 'clear' ? (
        <button
          type="button"
          className="empty-bar"
          data-testid="empty-rack"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          Empty rack
        </button>
      ) : notice ? (
        <div className={`notice ${notice.tone}`}>{notice.text}</div>
      ) : null}

      {pending.kind === 'clear' && notice ? (
        <button
          type="button"
          className={`notice ${notice.tone}`}
          data-testid="empty-rack-hint"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          {notice.text}
        </button>
      ) : null}

      <p className="blurb">
        Event kit on this machine. Mark a piece out, mark it back. No calendar cloud.
        Stays under {STORAGE_KEY}.
      </p>

      <ul className="counts" aria-label={headerTotals(counts)} data-testid="counts">
        <li>
          <strong data-testid="count-pieces">{counts.pieces}</strong> {counts.pieces === 1 ? 'piece' : 'pieces'}
        </li>
        <li className="out">
          <strong data-testid="count-out">{counts.out}</strong> out
        </li>
        <li className="open">
          <strong data-testid="count-back">{counts.back}</strong> back
        </li>
      </ul>

      <section className="composer">
        <p className="kicker">Add a piece</p>
        <form
          className="gate-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitPiece()
          }}
        >
          <label>
            Piece
            <input value={name} onChange={(event) => setName(event.target.value)} data-testid="name" placeholder="8ft table" />
          </label>
          <label>
            Qty
            <input value={qty} onChange={(event) => setQty(event.target.value)} data-testid="qty" inputMode="numeric" />
          </label>
          <label>
            Out to
            <input value={who} onChange={(event) => setWho(event.target.value)} data-testid="who" placeholder="optional" />
          </label>
          <button type="submit" className="solid wide" data-testid="add" disabled={!name.trim()}>
            Add piece
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">Rack</p>
          <p className="hint">Check out or back. Two-click remove.</p>
        </div>
        {state.pieces.length === 0 ? (
          <p className="empty">No pieces yet.</p>
        ) : (
          <ul className="list" data-testid="pieces">
            {state.pieces.map((piece) => {
              const armed = pending.kind === 'remove' && pending.id === piece.id
              return (
                <li key={piece.id} className={`card${piece.out ? ' out' : ' open'}`}>
                  <div>
                    <p className="name">{piece.name}</p>
                    <p className="habit">
                      ×{piece.qty}
                      {piece.out ? (piece.who ? ` · out to ${piece.who}` : ' · out') : ' · back'}
                    </p>
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className={`tiny${piece.out ? ' no on' : ' yes'}`}
                      data-testid={`toggle-${piece.id}`}
                      onClick={() => setState((prev) => toggleOut(prev, piece.id))}
                    >
                      {piece.out ? 'Mark back' : 'Check out'}
                    </button>
                    <button type="button" className={`tiny danger${armed ? ' warn' : ''}`} onClick={() => requestRemove(piece.id)}>
                      {armed ? 'Sure?' : 'Remove'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="foot">Local only. No calendar cloud. What&apos;s out. What&apos;s back. · {STORAGE_KEY}</p>
    </div>
  )
}
