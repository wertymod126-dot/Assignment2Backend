let profiles = [
    {
        id: 1,
        name: 'Adilbek Shangerey',
        email: 'adilbek@example.com',
        title: 'Software Engineering Student',
        bio: 'Second-year student at AITU.'
    }
];

const findAll = () => profiles;
const findById = id => profiles.find(profile => profile.id === id);

module.exports = { findById, findAll };