import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import AuthRoute from './Routes/AuthRoute.js';
import UserRoute from './Routes/UserRoute.js';
import PostRoute from './Routes/PostRoute.js';
import UploadRoute from './Routes/UploadRoute.js';


// Routes
const app = express();


// to serve images for public (public folder)
app.use(express.static('public'));
app.use('/images', express.static('images'));


// MiddleWare
app.use(bodyParser.json({ limit: "30mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));
app.use(cors());

dotenv.config();

// Support multiple common env var names for the MongoDB connection URI
const mongoUri = process.env.MONGO_DB || process.env.MONGODB_URI || process.env.MONGO_URI;
if (!mongoUri) {
    console.error('Missing MongoDB connection string. Set MONGO_DB or MONGODB_URI in your .env');
    process.exit(1);
}

mongoose.connect(mongoUri)
    .then(() => {
        // Confirmation log for successful MongoDB connection
        console.log('Connected to MongoDB');

        const port = process.env.PORT || 5174;
        app.listen(port, () => console.log(`listening at ${port}`));
    })
    .catch((error) => {
        console.error('Failed to connect to MongoDB:', error.message || error);
        process.exit(1);
    });


// uses of routes

app.use('/api/auth', AuthRoute);
app.use('/api/user', UserRoute);
app.use('/api/post', PostRoute);
app.use('/api/upload', UploadRoute);

