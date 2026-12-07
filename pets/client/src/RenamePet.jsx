import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { UPDATE_PET } from './queries.js'

// No `update` function needed: updatePet returns the pet's `id` and new `name`,
// so Apollo merges them into the cached Pet automatically.
export default function RenamePet({ pet }) {
  const [name, setName] = useState(pet.name)
  const [updatePet, { loading, error }] = useMutation(UPDATE_PET)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await updatePet({ variables: { id: pet.id, name } })
    } catch {
      // error is shown below
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'inline' }}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label={`Rename ${pet.name}`}
        required
      />
      <button disabled={loading || name === pet.name}>Rename</button>
      {error && <span role="alert"> {error.message}</span>}
    </form>
  )
}