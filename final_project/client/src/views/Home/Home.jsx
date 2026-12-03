import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { gql, useQuery, useMutation } from '@apollo/client'
import './Home.css'

const GET_USER = gql`
    query GetUser($id: ID!) {
        user(id: $id) {
            id
            username
            projects {
                id
                name
                hobby
                percentComplete
            }
        }
    }
`

const ADD_PROJECT = gql`
    mutation AddProject($userId: ID!, $name: String!, $hobby: String!, $unit: Unit!, $goal: Float!) {
        addProject(userId: $userId, name: $name, hobby: $hobby, unit: $unit, goal: $goal) {
            id
            name
            hobby
        }
    }
`

const UNITS = ['hours', 'chapters', 'pieces', 'levels']

export default function Home({ user }) {
    const [hobby, setHobby] = useState('')
    const [projectName, setProjectName] = useState('')
    const [goal, setGoal] = useState('')
    const [unit, setUnit] = useState(UNITS[0])

    const { loading, error, data } = useQuery(GET_USER, {
        variables: { id: user?.id },
        skip: !user,
    })

    const [addProject, { loading: addingProject, error: addProjectError }] = useMutation(ADD_PROJECT, {
        refetchQueries: ['GetUser'],
        onCompleted: () => {
            setProjectName('')
            setGoal('')
        },
        onError: () => {},
    })

    const parsedGoal = parseFloat(goal)
    const projectValid = hobby.trim() && projectName.trim() && parsedGoal >= 1

    const handleProjectSubmit = (e) => {
        e.preventDefault()
        if (!projectValid) return
        addProject({
            variables: {
                userId: user.id,
                name: projectName.trim(),
                hobby: hobby.trim(),
                unit,
                goal: parsedGoal,
            },
        })
    }

    if (!user) return <Navigate to="/login" replace />
    if (loading) return <p className="pad-status">Loading ...</p>
    if (error) return <p className="pad-status">Couldn't load your projects: {error.message}</p>
    if (!data.user) {
        return (
            <p className="pad-status">
                Couldn't find your account. <Link to="/login">Log in again</Link>
            </p>
        )
    }

    const projects = data.user.projects
    const hobbies = [...new Set(projects.map((project) => project.hobby))].sort((a, b) =>
        a.localeCompare(b)
    )

    return (
        <main className="pad">
            <h1 className="pad-title">My hobbies</h1>

            <h2 className="pad-line form-label">Add a project</h2>
            <form onSubmit={handleProjectSubmit}>
                <div className="pad-line hobby-form">
                    <input
                        className="hobby-input hobby-field"
                        type="text"
                        list="hobby-options"
                        value={hobby}
                        onChange={(e) => setHobby(e.target.value)}
                        placeholder="Hobby"
                        aria-label="Hobby for the new project"
                    />
                    <datalist id="hobby-options">
                        {hobbies.map((hobbyName) => (
                            <option key={hobbyName} value={hobbyName} />
                        ))}
                    </datalist>
                    <input
                        className="hobby-input"
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder="New project"
                        aria-label="New project name"
                    />
                </div>
                <div className="pad-line hobby-form">
                    <input
                        className="hobby-input small-input"
                        type="number"
                        min="1"
                        step="any"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder="Goal"
                        aria-label="Goal"
                    />
                    <select
                        className="hobby-input unit-select"
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        aria-label="Unit"
                    >
                        {UNITS.map((u) => (
                            <option key={u} value={u}>
                                {u}
                            </option>
                        ))}
                    </select>
                    <button className="hobby-add" type="submit" disabled={addingProject || !projectValid}>
                        {addingProject ? 'Adding ...' : 'Add project'}
                    </button>
                </div>
            </form>
            {addProjectError && (
                <p className="pad-line pad-error">Couldn't add project: {addProjectError.message}</p>
            )}

            {projects.length === 0 && (
                <p className="pad-line">No projects yet. Add one above to start your list.</p>
            )}

            {hobbies.map((hobbyName) => (
                <section key={hobbyName}>
                    <h2 className="pad-line hobby-name">{hobbyName}</h2>
                    <ul className="projects">
                        {projects
                            .filter((project) => project.hobby === hobbyName)
                            .map((project) => (
                                <li key={project.id} className="pad-line project">
                                    <Link to={`/project/${project.id}`} className="project-link">
                                        <span>– {project.name}</span>
                                        <span className="project-percent">
                                            {Math.round(Math.min(project.percentComplete, 1) * 100)}%
                                        </span>
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </section>
            ))}
        </main>
    )
}