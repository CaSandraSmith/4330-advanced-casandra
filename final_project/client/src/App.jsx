import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { gql } from '@apollo/client'
import { useApolloClient } from '@apollo/client/react'
import './App.css'
import Home from "./views/Home/Home"
import Project from "./views/Project/Project";
import Login from "./views/Login/Login";

const ME = gql`
  query Me {
    me {
      id
      username
    }
  }
`

function App() {
  const client = useApolloClient()
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('token')))

  useEffect(() => {
    if (!localStorage.getItem('token')) return
    client
      .query({ query: ME, fetchPolicy: 'network-only' })
      .then(({ data }) => {
        if (data.me) setUser(data.me)
        else localStorage.removeItem('token')
      })
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setChecking(false))
  }, [client])

  const handleLogout = async () => {
    localStorage.removeItem('token')
    setUser(null)
    await client.clearStore()
  }

  if (checking) return <p className="pad-status">Loading ...</p>

  return (
    <BrowserRouter>
      {user && (
        <div className="user-bar">
          <span>{user.username}</span>
          <button className="hobby-add" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/project/:id" element={<Project user={user} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App