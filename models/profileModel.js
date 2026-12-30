const pool = require('../config/db');

const findAll = async (title) => {
    if  (title) {
        const result = await pool.query(
            'SELECT * FROM profiles WHERE professional_title ILIKE $1 ORDER BY id',
            [`%${title}%`]
        );
        return result.rows;
    }

    const  result = await pool.query(
        'SELECT * FROM profiles ORDER BY id'
    );
    return result.rows;
};

const findById = async (id) => {
    if  (id && id != '') {
        const result = await pool.query(
            'SELECT * FROM profiles WHERE id = $1', [id]
        );
        return result.rows[0];
    }
};

const create = async ({ name, email, professional_title, bio }) => {
    const result = await pool.query(
        `INSERT INTO profiles (name, email, professional_title, bio)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [name, email, professional_title, bio ?? null]
    );
    return result.rows[0];
};

const update = async (id, { name, email, professional_title, bio }) => {
    const result = await pool.query(
        `UPDATE profiles
         SET name = $1, email = $2, professional_title = $3, bio = $4
         WHERE id = $5
         RETURNING *`,
        [name, email, professional_title, bio ?? null, id]
    );
    return result.rows[0];
};

const remove = async (id) => {
    const result = await pool.query('DELETE FROM profiles WHERE id = $1', [id]);
    return result.rowCount > 0;
};



module.exports = { findById, findAll, create, update, remove };