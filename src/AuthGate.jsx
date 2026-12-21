import React, { createContext, useContext, useEffect, useState } from 'react'
import './auth-gate.css'

const AuthContext = createContext(null)
export const useResortAuth = () => useContext(AuthContext)

function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
  </svg>
}

function EyeIcon({ visible }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {visible && <path d="m4 3 16 18" />}
  </svg>
}

export default function AuthGate({ brand, children }) {
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        const data = await response.json()
        if (!active) return
        setState(response.ok && data.signedIn ? 'signedIn' : 'signedOut')
        if (!response.ok) setError(data.error || 'Sign-in unavailable.')
      })
      .catch(() => { if (active) { setState('signedOut'); setError('Sign-in unavailable. Please try again.') } })
    return () => { active = false }
  }, [])

  async function requestSession(body) {
    const response = await fetch('/api/session', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin', body: JSON.stringify(body),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Sign-in unavailable.')
  }

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await requestSession({ account: form.get('account'), password: form.get('password') })
      setVisible(false)
      setState('signedIn')
      window.scrollTo(0, 0)
    } catch (err) { setError(err.message || 'Sign-in unavailable. Please try again.') }
    finally { setBusy(false) }
  }

  async function signOut() {
    setBusy(true)
    try {
      await requestSession({ action: 'logout' })
      setState('signedOut')
      setError('')
      history.replaceState(null, '', location.pathname + location.search)
      window.scrollTo(0, 0)
    } finally { setBusy(false) }
  }

  if (state === 'signedIn') return <AuthContext.Provider value={{ signOut, busy }}>{children}</AuthContext.Provider>
  return <main className="resort-auth-screen">
    {state === 'loading' ? <p role="status">Checking session…</p> :
      <form className="resort-auth-card" onSubmit={submit}>
        <div className="resort-auth-lock"><LockIcon /></div>
        <p className="resort-auth-brand">{brand} · Coastal sanctuary</p>
        <h1>Sign in.</h1>
        <p className="resort-auth-description">Enter your account details to open Azure Resort.</p>
        <div className="resort-auth-fields">
          <label htmlFor="auth-account">Account</label>
          <input id="auth-account" name="account" autoComplete="username" required maxLength={128} />
          <label htmlFor="auth-password">Password</label>
          <div className="resort-auth-password">
            <input id="auth-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required maxLength={128} />
            <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>
              <EyeIcon visible={visible} />
            </button>
          </div>
          {error && <p role="alert" className="resort-auth-error">{error}</p>}
          <button className="resort-auth-submit" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>}
  </main>
}
