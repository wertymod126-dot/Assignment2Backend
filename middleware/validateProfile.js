const REQUIRED_FIELDS = ['name', 'email', 'title', 'bio'];

const validateProfile = (req, res, next) => {
    if( !req.body || typeof req.body !== 'object' ) {
        return res.status(400).json({error: 'Request body is required and must be json'});
    }

    const missing = REQUIRED_FIELDS.filter((field) => {
        const value = req.body[field];
        return typeof value !== 'string' || value.trim() === '';
    })

    if (missing.length > 0) {
        return res.status(400).json({
            error: 'Request body is missing required fields',
            fields: missing
        });
    }

    if (!req.body.email.includes('@')) {
        return res.status(400).json({ error: 'Email is not valid'})
    }

    next();
}

module.exports = validateProfile;