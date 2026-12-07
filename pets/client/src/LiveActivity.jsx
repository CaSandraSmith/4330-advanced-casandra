import { useState } from 'react'
import { useSubscription } from '@apollo/client/react'
import { PET_ADDED } from './queries.js'

const SPECIES = ['cat', 'dog', 'bird', 'rabbit', 'other']

export default function LiveActivity() {
  const [species, setSpecies] = useState('')
  const { data, loading, error } = useSubscription(PET_ADDED, {
    variables: { species: species || undefined },
  })

  let message
  if (error) message = <p>Live updates unavailable: {error.message}</p>
  else if (loading || !data) {
    message = <p>Listening for new {species || 'pets'}…</p>
  } else {
    message = <p>🐾 Just added: {data.petAdded.name} the {data.petAdded.species}</p>
  }

  return (
    <section>
      <label>
        Watch:{' '}
        <select value={species} onChange={e => setSpecies(e.target.value)}>
          <option value="">All species</option>
          {SPECIES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      {message}
    </section>
  )
}