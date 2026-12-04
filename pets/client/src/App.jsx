import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_PETS, ADD_PET, DELETE_PET } from "./queries.js";
import Auth from "./Auth.jsx";

export default function App() {
  const { data, loading, error } = useQuery(GET_PETS);
  const [addPet, { error: addError }] = useMutation(ADD_PET, {
    update(cache, { data }) {
      cache.modify({
        fields: {
          pets(existing = []) {
            const newRef = cache.writeFragment({
              data: data.addPet,
              fragment: gql`
                fragment NewPet on Pet {
                  id
                  name
                  species
                }
              `,
            });
            return [...existing, newRef];
          },
        },
      });
    },
  });
  const [deletePet] = useMutation(DELETE_PET, {
    update(cache, _result, { variables }) {
      cache.evict({
        id: cache.identify({ __typename: "Pet", id: variables.id }),
      });
      cache.gc();
    },
  });
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("cat");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addPet({
        variables: { name, species },
        optimisticResponse: {
          addPet: {
            __typename: "Pet",
            id: `temp-${Date.now()}`,
            name,
            species,
          },
        },
      });
      setName("");
    } catch {

    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <main>
      <Auth />
      <h1>Pets</h1>
      <form onSubmit={handleSubmit}>
        {addError && <p role="alert">Could not add pet: {addError.message}</p>}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          required
        />
        <select value={species} onChange={(e) => setSpecies(e.target.value)}>
          <option>cat</option>
          <option>dog</option>
          <option>bird</option>
          <option>rabbit</option>
          <option>other</option>
        </select>
        <button>Add Pet</button>
      </form>
      <ul>
        {data.pets.map((pet) => (
          <li key={pet.id} style={{ opacity: pet.id.startsWith('temp-') ? 0.5 : 1 }}>
            {pet.name} ({pet.species})
            <button
              onClick={() =>
                deletePet({
                  variables: { id: pet.id },
                  optimisticResponse: { deletePet: true },
                })
              }
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
