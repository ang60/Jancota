import { config } from '@/src/config/config';

const API_BASE = config.api.baseUrl;

// Generic API request function
async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token');
    console.log('API Request:', `${API_BASE}${endpoint}`, 'Token:', token ? 'Present' : 'Missing');

    const defaultHeaders = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
    };

    console.log('API Request Headers:', defaultHeaders);

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        });

        console.log('API Response:', response.status, response.statusText, 'URL:', response.url);

        if (!response.ok) {
            let errorText = '';
            try {
                errorText = await response.text();
            } catch (e) {
                errorText = 'Could not read error response';
            }

            console.error('API Error Details:', {
                status: response.status,
                statusText: response.statusText,
                url: response.url,
                errorText: errorText,
                headers: Object.fromEntries(response.headers.entries())
            });

            // For 404 responses, return null instead of throwing error
            if (response.status === 404) {
                return null;
            }

            throw new Error(`API request failed: ${response.statusText} (${response.status})`);
        }

        return response.json();
    } catch (error) {
        console.error('API Request Failed:', {
            endpoint,
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        });
        throw error;
    }
}

// Products API
export const productsApi = {
    getAll: () => apiRequest('/products'),
    getById: (id: string) => apiRequest(`/products/${id}`),
    getByCategory: (category: string) => apiRequest(`/products/category/${category}`),
    getByBarcode: (barcode: string) => apiRequest(`/products/barcode/${barcode}`),
    testBarcodes: () => apiRequest('/products/test-barcodes'),
    getCategories: () => apiRequest('/products/categories'),
    create: (data: any) => apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest(`/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest(`/products/${id}`, {
        method: 'DELETE',
    }),
    seed: () => apiRequest('/products/seed', {
        method: 'POST',
    }),
};

// Orders API
export const ordersApi = {
    getAll: () => apiRequest('/orders'),
    getById: (id: string) => apiRequest(`/orders/${id}`),
    getByStatus: (status: string) => apiRequest(`/orders/status/${status}`),
    getStats: () => apiRequest('/orders/stats'),
    create: (data: any) => apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest(`/orders/${id}`, {
        method: 'DELETE',
    }),
};

// Auth API
export const authApi = {
    login: (credentials: { username: string; password: string }) =>
        apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        }),
    register: (userData: { username: string; email: string; password: string; fullName?: string; role?: string }) =>
        apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        }),
};

// Accounting API
export const accountingApi = {
    getSalesReport: (startDate?: string, endDate?: string) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return apiRequest(`/accounting/sales-report?${params.toString()}`);
    },
    getPaymentMethods: (startDate?: string, endDate?: string) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return apiRequest(`/accounting/payment-methods?${params.toString()}`);
    },
    getTopSellingProducts: (limit?: number) => {
        const params = new URLSearchParams();
        if (limit) params.append('limit', limit.toString());
        return apiRequest(`/accounting/top-selling-products?${params.toString()}`);
    },
    getInventoryValue: () => apiRequest('/accounting/inventory-value'),
    getLowStockProducts: (threshold?: number) => {
        const params = new URLSearchParams();
        if (threshold) params.append('threshold', threshold.toString());
        return apiRequest(`/accounting/low-stock-products?${params.toString()}`);
    },
    getDailyRevenue: (days?: number) => {
        const params = new URLSearchParams();
        if (days) params.append('days', days.toString());
        return apiRequest(`/accounting/daily-revenue?${params.toString()}`);
    },
    getBalanceSheet: () => apiRequest('/accounting/balance-sheet'),
}; 