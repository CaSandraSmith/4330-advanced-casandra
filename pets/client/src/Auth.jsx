import { useState } from 'react'
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react'
import { LOGIN, REGISTER, ME } from './queries.js'

export default function Auth() {
  const client = useApolloClient()
  const { data } = useQuery(ME)
  const [login, { error: loginError, reset: resetLogin }] = useMutation(LOGIN)
  const [register, { error: registerError, reset: resetRegister }] = useMutation(REGISTER)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const isRegister = mode === 'register'
  const error = isRegister ? registerError : loginError

  const toggleMode = () => {
    resetLogin()
    resetRegister()
    setMode(isRegister ? 'login' : 'register')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const variables = { email, password }
      const token = isRegister
        ? (await register({ variables })).data.register.token
        : (await login({ variables })).data.login.token
      localStorage.setItem('token', token)
      setEmail('')
      setPassword('')
      await client.resetStore()  // refetch everything as the new user
    } catch {
      // error is shown below
    }
  }

  const handleLogout = async () => {
    localStorage.removeItem('token')
    await client.resetStore()  // clear cached data from the old user
  }

  if (data?.me) {
    return (
      <p>
        Logged in as {data.me.email} ({data.me.role})
        <button onClick={handleLogout}>Log out</button>
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
      <button>{isRegister ? 'Register' : 'Log in'}</button>
      <button type="button" onClick={toggleMode}>
        {isRegister ? 'Have an account? Log in' : 'Need an account? Register'}
      </button>
      {error && <p role="alert">{error.message}</p>}
    </form>
  )
}