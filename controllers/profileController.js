const Profile = require('../models/profileModel');

const getAllProfiles = (req, res) => {
    res.status(200).json(Profile.findAll());
};

const getProfileById = (req, res) => {
    const id = Number(req.params.id);
    const profile = Profile.findById(id);

    if (!profile) {
        return res.status(404).json({ error: 'Profile Not Found' });
    }

    res.status(200).json(profile);
}

const createProfile = (req, res) => {
    const profile = Profile.create(req.body);
    res.status(201).json(profile);
}

const updateProfile = (req, res) => {
    const id = Number(req.params.id);
    const profile = Profile.update(id, req.body);

    if (!profile) {
        return res.status(404).json({ error: 'Profile Not Found' });
    }

    res.status(200).json(profile);
}

const removeProfile = (req, res) => {
    const id = Number(req.params.id);
    const deleted = Profile.remove(id);

    if (!deleted) {
        return res.status(404).json({ error: 'Profile Not Found' });
    }
    res.status(200).json({ message: 'Profile Deleted' });
}

module.exports = { getProfileById, getAllProfiles, createProfile, updateProfile, removeProfile };