import express from 'express';

const router = express.Router();

const services = [
    {
        id: 'truck-1',
        type: 'Truck',
        capacity: '1000kg',
        basePrice: 50,
        description: 'Heavy duty truck for large moves',
    },
    {
        id: 'van-1',
        type: 'Van',
        capacity: '500kg',
        basePrice: 30,
        description: 'Compact van for small deliveries',
    },
];

// @route   GET /api/services
// @desc    List available services
// @access  Public
router.get('/', (req, res) => {
    res.json(services);
});

export default router;
