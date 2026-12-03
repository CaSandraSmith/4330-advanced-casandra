const resolvers = {
  Query: {
    pets: (_, __, { Pet }) => Pet.find().exec(),
    pet: (_, { id }, { Pet }) => Pet.findById(id).exec(),
    shelters: (_, __, { Shelter }) => Shelter.find().exec(),
    shelter: (_, { id }, { Shelter }) => Shelter.findById(id).exec(),
  },
  Mutation: {
    addPet: (_, args, { Pet }) => Pet.create(args),
    addShelter: (_, args, { Shelter }) => Shelter.create(args),
    deleteShelter: async (_, { id }, { Pet, Shelter }) => {
    const deleted = await Shelter.findByIdAndDelete(id).exec()
        if (!deleted) return false
        await Pet.updateMany({ shelterId: id }, { $unset: { shelterId: 1 } }).exec()
        return true
    },
  },
  Pet: {
    shelter: (pet, _, { Shelter }) => {
      if (!pet.shelterId) return null
      return Shelter.findById(pet.shelterId).exec()
    },
  },
  Shelter: {
    pets: (shelter, _, { Pet }) => Pet.find({ shelterId: shelter.id }).exec(),
  },
}

export default resolvers