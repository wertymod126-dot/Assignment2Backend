const express = require('express');
const profileRoutes = require('./routes/profileRoutes');
const pool = require('./config/db');
const app = express();

const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    next();
});

app.use(express.json());
app.use('/api/profiles', profileRoutes);

app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON in request body' });
    }

    if (err.code === '23505') {
        return res.status(409).json({error: 'A profile with this email already exists'});
    }

    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});


const startServer = async () => {
    try {
        const result = await pool.query('SELECT current_database() as db')
        const dbName = result.rows[0].db;

        if (dbName !== "portfolio_db") {
            console.error(`Wrong database: ${dbName}. Expected database: portfolio_db`);
            process.exit(1);
        }

        console.log(`Connected to database: ${dbName}`);

        app.listen(PORT, () => {
            console.log(`Server started on port ${PORT}`);
        })
    } catch (error) {
        console.error(`Could not connect to database ${error.code || error.message} | Check if PostgreSQL is running and values in .env are correct`);
        process.exit(1);
    }
}


startServer();