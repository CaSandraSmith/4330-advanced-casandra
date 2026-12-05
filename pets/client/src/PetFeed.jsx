import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { GET_PETS_CONNECTION } from './queries.js'

const SPECIES = ['cat', 'dog', 'bird', 'rabbit', 'other']

export default function PetFeed() {
  const [species, setSpecies] = useState('')

  const { data, previousData, loading, error, fetchMore } = useQuery(GET_PETS_CONNECTION, {
    variables: { first: 10, species: species || undefined },
  })

  if (error) return <p>Error: {error.message}</p>

  // Keep the previous list visible while a new filter loads
  const connection = (data ?? previousData)?.petsConnection
  if (!connection) return <p>Loading...</p>

  const { edges, pageInfo } = connection

  return (
    <section style={{ opacity: loading ? 0.5 : 1 }}>
      <label>
        Species:{' '}
        <select value={species} onChange={e => setSpecies(e.target.value)}>
          <option value="">All</option>
          {SPECIES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>

      <ul>
        {edges.map(({ node }) => (
          <li key={node.id}>
            {node.name} ({node.species})
          </li>
        ))}
      </ul>

      {edges.length === 0 && !loading && <p>No pets found.</p>}

      {pageInfo.hasNextPage && (
        <button
          onClick={() => fetchMore({ variables: { after: pageInfo.endCursor } })}
          disabled={loading}
        >
          Load more
        </button>
      )}
    </section>
  )
}