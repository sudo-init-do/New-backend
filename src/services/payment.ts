// Mock Payment Service
// In production, use 'stripe' or 'paypal-rest-sdk' packages

export const processPayment = async (amount: number, currency: string, source: string) => {
    console.log(`Processing payment of ${amount} ${currency} from ${source}`);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate success
    return {
        success: true,
        transactionId: `txn_${Math.random().toString(36).substring(7)}`,
        status: 'completed'
    };
};

export const refundPayment = async (transactionId: string) => {
    console.log(`Refunding transaction ${transactionId}`);

    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        status: 'refunded'
    };
};
