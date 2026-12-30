require('dotenv').config({ quiet: true });
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
    user: process.env.PGUSER,
    database: process.env.PGDATABASE,
    password: process.env.PGPASSWORD
})

module.exports = pool;
