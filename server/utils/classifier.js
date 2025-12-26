/**
 * Simple heuristic classifier based on keywords.
 * 
 * Rules:
 * - "invoice", "payment", "bill" → billing
 * - "login", "error", "broken", "bug", "can't access" → technical_support
 * - "quote", "new project", "engagement", "proposal" → new_matter_project
 * - otherwise → other
 * 
 * @param {string} description 
 * @returns {string} One of: billing, technical_support, new_matter_project, other
 */
export function classifyIntake(description) {
    // Basic normalization: lower case and remove common punctuation for better matching
    const text = description.toLowerCase().replace(/[!.?,;:]/g, '');

    const rules = [
        {
            category: 'billing',
            keywords: [
                'invoice', 'payment', 'bill', 'charge', 'pricing', 'cost', 'subscription',
                'refund', 'receipt', 'credit card', 'transaction', 'overcharge',
                'billing', 'pay', 'checkout', 'premium', 'membership', 'stripe', 'paypal'
            ]
        },
        {
            category: 'technical_support',
            keywords: [
                'login', 'log in', 'password', 'error', 'broken', 'bug', 'can\'t access',
                'failed', 'crash', 'access', 'connection', 'slow', 'down', 'glitch',
                'frozen', 'loading', 'white screen', 'timeout', 'refresh', 'sync',
                'update', 'not working', 'malfunction', 'hardware', 'software', 'api',
                'can\'t log in', 'cannot login', 'sign in', 'signin', 'account access'
            ]
        },
        {
            category: 'new_matter_project',
            keywords: [
                'quote', 'new project', 'engagement', 'proposal', 'hire', 'service',
                'partnership', 'consultation', 'estimate', 'scoping', 'collaboration',
                'help me build', 'develop', 'create', 'launch', 'startup', 'strategy',
                'opportunity', 'tender', 'rfp'
            ]
        }
    ];

    for (const rule of rules) {
        if (rule.keywords.some(keyword => text.includes(keyword))) {
            return rule.category;
        }
    }

    return 'other';
}
