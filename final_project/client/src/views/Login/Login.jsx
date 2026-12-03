import { useState } from 'react'
import { useNavigate } from 'react-router'
import { gql, useMutation } from '@apollo/client'
import '../Home/Home.css'
import './Login.css'

const ADD_USER = gql`
    mutation AddUser($username: String!) {
        addUser(username: $username) {
            id
            username
        }
    }
`

export default function Login({ setUser }) {
    const navigate = useNavigate()
    const [username, setUsername] = useState('')

    const [addUser, { loading, error }] = useMutation(ADD_USER, {
        onCompleted: (data) => {
            setUser(data.addUser)
            navigate('/')
        },
        onError: () => {},
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        const trimmed = username.trim()
        if (!trimmed) return
        addUser({ variables: { username: trimmed } })
    }

    return (
        <main className="pad">
            <h1 className="pad-title">Hobby tracker</h1>
            <p className="pad-line">Pick a username to start your notebook.</p>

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
                    <button className="hobby-add" type="submit" disabled={loading || !username.trim()}>
                        {loading ? 'Creating ...' : 'Create account'}
                    </button>
                </div>
            </form>
            {error && <p className="pad-line pad-error">Couldn't create account: {error.message}</p>}
            <p className="pad-line login-note">Passwords are coming soon.</p>
        </main>
    )
}