const REQUIRED_FIELDS = ['name', 'email', 'professional_title'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

    if (req.body.name.trim().length < 3) {
        return res.status(400).json({ error: 'name must be at least 3 characters' });
    }

    if (!EMAIL_REGEX.test(req.body.email.trim())) {
        return res.status(400).json({ error: 'Email is not valid'})
    }

    next();
}

module.exports = validateProfile;