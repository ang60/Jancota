export const config = {
    app: {
        name: process.env.NEXT_PUBLIC_APP_NAME || 'Jancota',
        description: process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Sustainable Farming Solutions',
    },

    api: {
        baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
        version: process.env.NEXT_PUBLIC_API_VERSION || 'v1',
        authEndpoints: process.env.NEXT_PUBLIC_AUTH_ENDPOINTS || '/auth',
    },

    environment: process.env.NODE_ENV || 'development',
};

export const getApiUrl = (endpoint: string) => {
    return `${config.api.baseUrl}${endpoint}`;
};

export const getAuthUrl = (endpoint: string) => {
    return getApiUrl(`${config.api.authEndpoints}${endpoint}`);
}; 