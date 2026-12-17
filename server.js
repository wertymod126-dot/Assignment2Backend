const express = require('express');
const profileRoutes = require('./routes/profileRoutes');
const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/profiles', profileRoutes);


const server = app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
})