import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { gql } from '@apollo/client'
import { useQuery, useMutation } from '@apollo/client/react'
import './Home.css'

const PAGE_SIZE = 10

const GET_PROJECTS = gql`
    query GetProjects($first: Int!, $after: String) {
        projectsConnection(first: $first, after: $after) {
            edges {
                cursor
                node {
                    id
                    name
                    hobby
                    percentComplete
                }
            }
            pageInfo {
                hasNextPage
                endCursor
            }
        }
    }
`

const ADD_PROJECT = gql`
    mutation AddProject($name: String!, $hobby: String!, $unit: Unit!, $goal: Float!) {
        addProject(name: $name, hobby: $hobby, unit: $unit, goal: $goal) {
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

    const { loading, error, data, fetchMore } = useQuery(GET_PROJECTS, {
        variables: { first: PAGE_SIZE },
        skip: !user,
    })

    const [addProject, { loading: addingProject, error: addProjectError }] = useMutation(ADD_PROJECT, {
        refetchQueries: ['GetProjects'],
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
                name: projectName.trim(),
                hobby: hobby.trim(),
                unit,
                goal: parsedGoal,
            },
        })
    }

    if (!user) return <Navigate to="/login" replace />
    if (loading && !data) return <p className="pad-status">Loading ...</p>
    if (error) return <p className="pad-status">Couldn't load your projects: {error.message}</p>

    const { edges, pageInfo } = data.projectsConnection

    return (
        <main className="pad">
            <h1 className="pad-title">My hobbies</h1>

            <h2 className="pad-line form-label">Add a project</h2>
            <form onSubmit={handleProjectSubmit}>
                <div className="pad-line hobby-form">
                    <input
                        className="hobby-input hobby-field"
                        type="text"
                        value={hobby}
                        onChange={(e) => setHobby(e.target.value)}
                        placeholder="Hobby"
                        aria-label="Hobby for the new project"
                    />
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

            <h2 className="pad-line form-label">My projects</h2>
            {edges.length === 0 && (
                <p className="pad-line">No projects yet. Add one above to start your list.</p>
            )}

            <ul className="projects">
                {edges.map(({ node: project }) => (
                    <li key={project.id} className="pad-line project">
                        <Link to={`/project/${project.id}`} className="project-link">
                            <span>
                                – {project.name} <span className="project-hobby">({project.hobby})</span>
                            </span>
                            <span className="project-percent">
                                {Math.round(Math.min(project.percentComplete, 1) * 100)}%
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            {pageInfo.hasNextPage && (
                <div className="pad-line hobby-form">
                    <button
                        className="hobby-add"
                        type="button"
                        onClick={() => fetchMore({ variables: { after: pageInfo.endCursor } })}
                    >
                        Load more
                    </button>
                </div>
            )}
        </main>
    )
}