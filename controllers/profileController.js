const Profile = require('../models/profileModel');

const getAllProfiles = (req, res) => {
    res.status(200).json(Profile.findAll());
};

const getProfileById = (req, res) => {
    const id = Number(req.params.id);
    const profile = Profile.findById(id);

    if (!profile) {
        res.status(404).json({ error: 'Profile Not Found' });
    }

    res.status(200).json(profile);
}

module.exports = { getProfileById, getAllProfiles };