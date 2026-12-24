export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    SIGNUP: '/auth/signup',
    VIEW: '/auth/view',
    EDIT: '/auth/edit',
    FORGOT_PASSWORD_REQUEST: '/auth/forgot-password/request',
    FORGOT_PASSWORD_RESET: '/auth/forgot-password/reset',
    SUBSCRIPTION: '/auth/subscription',
  },

  MERCHANT: {
    PROFILE: '/auth/view',
  },

  CUSTOMERS: {
    BASE: '/customers/getCustomer',
    SEARCH: '/customers/search',
    CREATE: '/customers/createCustomer',
    UPDATE: '/customers/updateCustomer',
    DELETE: '/customers/deleteCustomer',
    IMPORT: '/customers/import',
    EXPORT: '/customers/export',
    TEMPLATE: '/customers/template/sample',
  },

  PRODUCTS: {
    BASE: '/products/getProducts',
    SEARCH: '/products/search',
    CREATE: '/products/createProduct',
    UPDATE: '/products/updateProduct',
    DELETE: '/products/deleteProduct',
    IMPORT: '/products/import',
    EXPORT: '/products/export',
    ANALYTICS: '/products/analytics',
    TEMPLATE: '/products/template/sample',
  },

  CATEGORY: {
    BASE: '/category/list',
    SEARCH: '/category/search',
    CREATE: '/category/create',
    UPDATE: '/category/update',
    DELETE: '/category/delete',
    IMPORT: '/category/import',
    EXPORT: '/category/export',
    TEMPLATE: '/category/template/sample',
  },

  BRAND: {
    BASE: '/brand/list',
    SEARCH: '/brand/search',
    CREATE: '/brand/create',
    UPDATE: '/brand/update',
    DELETE: '/brand/delete',
    IMPORT: '/brand/import',
    EXPORT: '/brand/export',
    TEMPLATE: '/brand/template/sample',
  },

  SUPPLIERS: {
    BASE: '/supplier/list',
    CREATE: '/supplier/create',
    UPDATE: '/supplier/update',
    DELETE: '/supplier/delete',
    EXPORT: '/supplier/export',
    IMPORT: '/supplier/import',
    TEMPLATE: '/supplier/template/sample',
  },

  STAFF: {
    BASE: '/staff/list',
    CREATE: '/staff/create',
    UPDATE: '/staff/update',
    DELETE: '/staff/delete',
    EXPORT: '/staff/export',
    IMPORT: '/staff/import',
    TEMPLATE: '/staff/template/sample',
  },

  PURCHASE: {
    BASE: '/purchase/list',
    CREATE: '/purchase/create',
    GET_BY_ID: '/purchase',
    UPDATE: '/purchase/update',
    DELETE: '/purchase/delete',
    EXPORT: '/purchase/export',
    IMPORT: '/purchase/import',
    TEMPLATE: '/purchase/template/sample',
  },

  SALE: {
    BASE: '/sale/list',
    CREATE: '/sale/create',
    GET_BY_ID: '/sale',
    UPDATE: '/sale/update',
    DELETE: '/sale/delete',
    NEXT_INVOICE: '/sale/next-invoice-number',
    STAFF_INCENTIVE_SUMMARY: '/sale/staff-incentive-summary',
    STAFF_MONTHLY_INCENTIVE: '/sale/staff-incentive',
  },

  PAYMENT: {
    BASE: '/payment/list',
    CREATE: '/payment/create',
    DUES: '/payment/dues',
    SUMMARY: '/payment/summary',
    ANALYTICS: '/payment/analytics',
    LEDGER: '/payment/ledger',
    DELETE: '/payment/delete',
    GET_BY_ID: '/payment',
  },

  STOCK_HISTORY: {
    BASE: '/stock-history/list',
    PRODUCT: '/stock-history/product',
    ADJUST: '/stock-history/adjust',
  },

  DASHBOARD: {
    STATS: '/dashboard/stats',
  },

  ATTENDANCE: {
    MARK: '/attendance/mark',
    MARK_BULK: '/attendance/mark-bulk',
    STAFF: '/attendance/staff',
    DATE: '/attendance/date',
    WEEKLY_SALARY: '/attendance/weekly-salary',
    MONTHLY_SALARY: '/attendance/monthly-salary',
  },

  SYSTEM: {
    CHECK_CONNECTION: '/checkConnection',
  },
}

export default API_ENDPOINTS
