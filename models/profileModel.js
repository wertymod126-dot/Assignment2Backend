let profiles = [
    {
        id: 1,
        name: 'Adilbek Shangerey',
        email: 'adilbek@example.com',
        title: 'Software Engineering Student',
        bio: 'Second-year student at AITU.'
    }
];

let nextId = 0;

const findAll = () => profiles;

const findById = id => profiles.find(profile => profile.id === id);

const create = ({name, email, title, bio}) => {
    const profile = { id: nextId++, name, email, title, bio };
    profiles.push(profile);
    return profile;
}

module.exports = { findById, findAll, create };