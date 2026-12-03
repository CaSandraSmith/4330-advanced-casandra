import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import './App.css'
import Home from "./views/Home/Home"
import Project from "./views/Project/Project";
import Login from "./views/Login/Login";

function App() {
  const [user, setUser] = useState(null)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/project/:id" element={<Project user={user} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App