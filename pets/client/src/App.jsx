import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { gql } from '@apollo/client'
import { GET_PETS, ADD_PET, DELETE_PET, ME } from "./queries.js";
import { usePetSubscriptions } from "./usePetSubscriptions.js";
import Auth from "./Auth.jsx";
import LiveActivityFeed from "./LiveActivity.jsx"
import PetPages from "./PetPages.jsx"
import PetFeed from "./PetFeed.jsx"
import RenamePet from "./RenamePet.jsx"

export default function App() {
  usePetSubscriptions()
  const { data, loading, error } = useQuery(GET_PETS);
  const { data: meData } = useQuery(ME);
  const me = meData?.me;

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
                  createdBy { id }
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
            createdBy: me ? { __typename: "User", id: me.id } : null,
          },
        },
      });
      setName("");
    } catch {
      // addError is set; the optimistic pet has been removed
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <main>
      <Auth />
      <LiveActivityFeed />
      <PetPages />
      <PetFeed />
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
        {data.pets.map((pet) => {
          const isOwner = me && pet.createdBy?.id === me.id;
          const isPending = pet.id.startsWith('temp-');
          return (
            <li key={pet.id} style={{ opacity: isPending ? 0.5 : 1 }}>
              {pet.name} ({pet.species})
              {isOwner && !isPending && (
                <>
                  {" "}
                  <RenamePet pet={pet} />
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
                </>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}