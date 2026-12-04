import { useState } from 'react'
import { useNavigate } from 'react-router'
import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'
import '../Home/Home.css'
import './Login.css'

const LOGIN = gql`
    mutation Login($username: String!, $password: String!) {
        login(username: $username, password: $password) {
            token
            user {
                id
                username
            }
        }
    }
`

const REGISTER = gql`
    mutation Register($username: String!, $password: String!) {
        register(username: $username, password: $password) {
            token
            user {
                id
                username
            }
        }
    }
`

export default function Login({ setUser }) {
    const navigate = useNavigate()
    const [mode, setMode] = useState('login')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const finish = ({ token, user }) => {
        localStorage.setItem('token', token)
        setUser(user)
        navigate('/')
    }

    const [login, { loading: loggingIn, error: loginError }] = useMutation(LOGIN, {
        onCompleted: (data) => finish(data.login),
        onError: () => {},
    })

    const [register, { loading: registering, error: registerError }] = useMutation(REGISTER, {
        onCompleted: (data) => finish(data.register),
        onError: () => {},
    })

    const isRegister = mode === 'register'
    const loading = loggingIn || registering
    const error = isRegister ? registerError : loginError

    const handleSubmit = (e) => {
        e.preventDefault()
        const name = username.trim()
        if (!name || !password) return
        const variables = { username: name, password }
        if (isRegister) register({ variables })
        else login({ variables })
    }

    return (
        <main className="pad">
            <h1 className="pad-title">Hobby tracker</h1>
            <p className="pad-line">
                {isRegister ? 'Create an account to start your notebook.' : 'Log in to open your notebook.'}
            </p>

            <form onSubmit={handleSubmit}>
                <div className="pad-line hobby-form">
                    <input
                        className="hobby-input"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username"
                        aria-label="Username"
                        autoComplete="username"
                    />
                </div>
                <div className="pad-line hobby-form">
                    <input
                        className="hobby-input"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isRegister ? 'Password (8+ characters)' : 'Password'}
                        aria-label="Password"
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                    />
                    <button
                        className="hobby-add"
                        type="submit"
                        disabled={loading || !username.trim() || !password}
                    >
                        {loading ? 'Please wait ...' : isRegister ? 'Create account' : 'Log in'}
                    </button>
                </div>
            </form>
            {error && <p className="pad-line pad-error">{error.message}</p>}

            <p className="pad-line">
                {isRegister ? 'Already have an account? ' : 'New here? '}
                <button
                    className="login-switch"
                    type="button"
                    onClick={() => setMode(isRegister ? 'login' : 'register')}
                >
                    {isRegister ? 'Log in' : 'Create an account'}
                </button>
            </p>
        </main>
    )
}