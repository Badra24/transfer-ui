/**
 * API Service Layer for Transfer Service
 */

const API_BASE = '/transfer/v1';

/**
 * Make API request with error handling
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;

    // Merge headers properly - custom headers override defaults, but Content-Type is always preserved
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'X-User-Id': 'USER001',
        'X-Customer-Id': 'CUST001',
        'X-Cif': 'CIF001',
        'X-Device-Id': 'DEVICE001',
        'X-Channel-Id': 'WEB',
        'X-Phone-Number': '081234567890',
    };

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, config);

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || `HTTP ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        throw error;
    }
}

/**
 * Health check
 */
export async function checkHealth() {
    return request('/health');
}

/**
 * Get transfer methods
 */
export async function getTransferMethods() {
    return request('/transfer-method');
}

/**
 * Get bank list
 */
export async function getBankList(isBiFast = false) {
    return request(`/bank-list?isBIFast=${isBiFast}`);
}

/**
 * Prepare transfer (with FDS check)
 * @param {string} serviceCode - Transfer service code
 * @param {object} data - Transfer request data
 * @param {object} debtorAccount - Selected debtor account (for dynamic headers)
 */
export async function prepareTransfer(serviceCode, data, debtorAccount = null) {
    const headers = {};
    if (debtorAccount) {
        headers['X-Cif'] = debtorAccount.cif;
        headers['X-User-Id'] = debtorAccount.cif; // Use CIF as User ID for demo
        headers['X-Customer-Id'] = debtorAccount.cif;
    }
    return request(`/${serviceCode}/preparation`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers,
    });
}

/**
 * Execute transfer
 * @param {string} serviceCode - Transfer service code
 * @param {string} transactionId - Transaction ID from preparation
 * @param {object} debtorAccount - Selected debtor account (for dynamic headers)
 */
export async function executeTransfer(serviceCode, transactionId, debtorAccount = null) {
    const headers = {};
    if (debtorAccount) {
        headers['X-Cif'] = debtorAccount.cif;
        headers['X-User-Id'] = debtorAccount.cif;
        headers['X-Customer-Id'] = debtorAccount.cif;
    }
    return request(`/${serviceCode}/execution`, {
        method: 'POST',
        body: JSON.stringify({ transactionId }),
        headers,
    });
}

/**
 * Get accounts (debtors and creditors) from backend
 */
export async function getAccounts() {
    return request('/accounts');
}

/**
 * Get FDS dashboard with rules, accounts analysis, and stats
 */
export async function getFdsDashboard() {
    return request('/fds/dashboard');
}

/**
 * Get active FDS rules with test scenarios
 */
export async function getFdsRules() {
    return request('/fds/rules');
}

/**
 * Get FDS account analysis
 */
export async function getFdsAccounts() {
    return request('/fds/accounts');
}



/**
 * Generate rules list (001-090, 901, 902, EFRuP)
 */
export function generateRules() {
    const rules = [];
    // Standard rules 001-090
    for (let i = 1; i <= 90; i++) {
        rules.push({
            code: String(i).padStart(3, '0'),
            status: 'inactive',
        });
    }
    // Custom rules 901, 902
    rules.push({ code: '901', status: 'inactive' });
    rules.push({ code: '902', status: 'inactive' });
    // EFRuP
    rules.push({ code: 'EFRuP', status: 'inactive' });
    return rules;
}

/**
 * Generate typologies list (001-216 + EFTyp)
 */
export function generateTypologies() {
    const typologies = [];
    for (let i = 1; i <= 216; i++) {
        typologies.push({
            code: String(i).padStart(3, '0'),
            status: 'inactive',
        });
    }
    typologies.push({ code: 'EFTyp', status: 'inactive' });
    return typologies;
}

/**
 * Simulate FDS evaluation results
 * Maps backend response to UI status updates
 */
export function mapFdsResponseToStatus(fdsResponse) {
    // Map FDS status to rule/typology activations
    const activeRules = [];
    const activeTypologies = [];

    if (fdsResponse?.fdsStatus === 'BLOCK') {
        // Simulate some rules triggered
        activeRules.push('018', '024', '030');
        activeTypologies.push('037', '044', '052');
    } else if (fdsResponse?.fdsStatus === 'PASS') {
        // Simulate pass checks
        activeRules.push('001', '002', '003');
        activeTypologies.push('001', '002');
    }

    return { activeRules, activeTypologies };
}
