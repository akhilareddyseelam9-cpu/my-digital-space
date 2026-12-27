import { useState } from 'react'
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
  sendPasswordResetEmail, GoogleAuthProvider, setPersistence,
  browserLocalPersistence, browserSessionPersistence
} from 'firebase/auth'
import { auth } from './firebase'
import './Login.css'

const errors = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'This email already has an account.',
  'auth/weak-password': 'Password needs at least 6 characters.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.'
}

// Small line icons for the input boxes
function Icon({ d }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  )
}

const mail = 'M3 6h18v12H3z M3 7l9 7 9-7'
const lock = 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4'
const eye = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [isRegister, setIsRegister] = useState(false)
  const [message, setMessage] = useState('')
  const [forgot, setForgot] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const keep = () => setPersistence(auth,
    remember ? browserLocalPersistence : browserSessionPersistence)

  function fail(error) {
    setMessage(errors[error.code] || error.code)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    try {
      await keep()
      const action = isRegister ? createUserWithEmailAndPassword : signInWithEmailAndPassword
      await action(auth, email, password)
    } catch (error) {
      fail(error)
    }
  }

  function handleGoogle() {
    setMessage('')
    keep().catch(fail)
    signInWithPopup(auth, new GoogleAuthProvider()).catch(fail)
  }

  function openForgot(open) {
    setForgot(open)
    setSent(false)
    setMessage('')
  }

  async function handleReset(event) {
    event.preventDefault()
    setMessage('')
    setSending(true)
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setSent(true)
    } catch (error) {
      fail(error)
    }
    setSending(false)
  }

  // Separate screen for resetting the password
  if (forgot) {
    return (
      <div className="auth">
        <img className="auth-art" src="/login-art.png" alt="My Digital Space" />
        <section className="auth-side">
          <div className="auth-card">
            <img className="card-folder" src="/card-folder.png" alt="" />
            <h2>Reset password</h2>
            {sent ? (
              <p className="sub">
                Request sent. If <b>{email}</b> has a password account, a reset link
                will arrive. Check Inbox and Spam.
              </p>
            ) : (
              <>
                <p className="sub">Enter your email to get a reset link.</p>
                <form onSubmit={handleReset}>
                  <div className="field">
                    <Icon d={mail} />
                    <input type="email" placeholder="Enter your email" value={email}
                      onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <button type="submit" className="main-btn" disabled={sending}>
                    {sending ? 'Sending...' : 'Send reset link'}
                  </button>
                </form>
              </>
            )}
            {message && <p className="message">{message}</p>}
            <p className="switch">
              <button className="text" onClick={() => openForgot(false)}>Back to Sign in</button>
            </p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="auth">
      <img className="auth-art" src="/login-art.png"
        alt="My Digital Space. Your space. Your files. Your way." />

      <section className="auth-side">
        <div className="auth-card">
          <img className="card-folder" src="/card-folder.png" alt="" />
          <h2>{isRegister ? 'Create account' : 'Welcome back'}</h2>
          <p className="sub">
            {isRegister ? 'Start building your library.' : 'Pick up right where you left off.'}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <Icon d={mail} />
              <input type="email" placeholder="Enter your email" value={email}
                onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <Icon d={lock} />
              <input type={show ? 'text' : 'password'} placeholder="Enter your password"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="eye" onClick={() => setShow(!show)}
                aria-label={show ? 'Hide password' : 'Show password'}>
                <Icon d={eye} />
              </button>
            </div>

            <div className="row">
              <label>
                <input type="checkbox" checked={remember}
                  onChange={(e) => setRemember(e.target.checked)} /> Remember me
              </label>
              {!isRegister && (
                <button type="button" className="text" onClick={() => openForgot(true)}>
                  Forgot password?
                </button>
              )}
            </div>

            <button type="submit" className="main-btn">
              {isRegister ? 'Register  →' : 'Sign in  →'}
            </button>
          </form>

          <div className="or">or</div>
          <button className="google" onClick={handleGoogle}>
            <b>G</b> Continue with Google
          </button>
          {message && <p className="message">{message}</p>}
          <p className="switch">
            {isRegister ? 'Have an account? ' : 'New here? '}
            <button className="text" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
        <div className="motto">BUILD • LEARN • INNOVATE</div>
      </section>
    </div>
  )
}

export default Login