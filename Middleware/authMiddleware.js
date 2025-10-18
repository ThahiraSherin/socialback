import jwt from 'jsonwebtoken';

// JWT authentication middleware
// Verifies Authorization header token (Bearer <token>) and attaches decoded payload to req.user
const authMiddleWare = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || req.headers.Authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_KEY);

        // attach useful info to request for downstream handlers
        req.userId = decoded?.id;
        req.user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
};

export default authMiddleWare;