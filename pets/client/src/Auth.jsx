import { useState } from 'react'
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react'
import { LOGIN, ME } from './queries.js'

export default function Auth() {
  const client = useApolloClient()
  const { data } = useQuery(ME)
  const [login, { error }] = useMutation(LOGIN)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const { data } = await login({ variables: { email, password } })
      localStorage.setItem('token', data.login.token)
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
    <form onSubmit={handleLogin}>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
      <button>Log in</button>
      {error && <p role="alert">{error.message}</p>}
    </form>
  )
}