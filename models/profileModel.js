let profiles = [
    {
        id: 1,
        name: 'Adilbek Shangerey',
        email: 'adilbek@example.com',
        title: 'Software Engineering Student',
        bio: 'Second-year student at AITU.'
    }
];

let nextId = 2;

const findAll = () => profiles;

const findById = id => profiles.find(profile => profile.id === id);

const create = ({name, email, title, bio}) => {
    const profile = { id: nextId++, name, email, title, bio };
    profiles.push(profile);
    return profile;
}

const update = (id, {name,email,title,bio}) => {

    const index = profiles.findIndex(profile => profile.id === id);
    if (index === -1) {
        return null;
    }

    profiles[index] = { id, name, email, title, bio };
    return profiles[index];

}

const remove = (id) => {
    const index = profiles.findIndex(profile => profile.id === id);

    if (index === -1) {
        return null;
    }

    profiles.splice(index, 1);
    return true;
}

module.exports = { findById, findAll, create, update, remove };