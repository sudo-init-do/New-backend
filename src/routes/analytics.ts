import express from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import Booking from '../models/Booking';
import User from '../models/User';
import Payment from '../models/Payment';

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get admin dashboard stats
// @access  Private (Admin)
router.get('/dashboard', authMiddleware, requireRole(['admin']), async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalDrivers = await User.countDocuments({ role: 'driver' });
        const totalBookings = await Booking.countDocuments();

        const bookingsByStatus = await Booking.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const revenue = await Payment.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const recentBookings = await Booking.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'name email')
            .populate('driverId', 'name');

        res.json({
            users: {
                total: totalUsers,
                drivers: totalDrivers
            },
            bookings: {
                total: totalBookings,
                byStatus: bookingsByStatus.reduce((acc, curr) => {
                    acc[curr._id] = curr.count;
                    return acc;
                }, {})
            },
            revenue: revenue[0]?.total || 0,
            recentActivity: recentBookings
        });
    } catch (error) {
        next(error);
    }
});

export default router;
