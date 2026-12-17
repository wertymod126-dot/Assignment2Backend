const express = require('express');
const controller = require('../controllers/profileController');

const router = express.Router();

router.get('/', controller.getAllProfiles);
router.get('/:id', controller.getProfileById)

module.exports = router;