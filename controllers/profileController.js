const Profile = require('../models/profileModel');

const getAllProfiles = async (req, res) => {
    const profiles = await Profile.findAll(req.query.title);
    res.status(200).json(profiles);
};

const getProfileById = async (req, res) => {
    const id = Number(req.params.id);
    const profile = await Profile.findById(id);
    if (!profile) {
        return res.status(404).json({error: 'Profile not found'});
    }

    res.status(200).json(profile);
}

const createProfile = async (req, res) => {
    const profile = await Profile.create(req.body);
    res.status(201).json(profile);
}

const updateProfile = async (req, res) => {
    const id = Number(req.params.id);
    const profile = await Profile.update(id, req.body);

    if (!profile) {
        return res.status(404).json({ error: 'Profile Not Found' });
    }

    res.status(200).json(profile);
}

const removeProfile = async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await Profile.remove(id);

    if (!deleted) {
        return res.status(404).json({ error: 'Profile Not Found' });
    }

    res.status(204).end();
}



module.exports = { getProfileById, getAllProfiles, createProfile, updateProfile, removeProfile };