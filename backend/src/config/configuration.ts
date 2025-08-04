export default () => ({
    port: parseInt(process.env.PORT, 10) || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',

    database: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/jancota',
    },

    jwt: {
        secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    cors: {
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    },

    api: {
        prefix: process.env.API_PREFIX || 'api',
        version: process.env.API_VERSION || 'v1',
    },
}); 