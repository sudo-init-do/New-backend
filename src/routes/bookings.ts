import express from 'express';
import Booking from '../models/Booking';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import Joi from 'joi';
import { AppError } from '../utils/errorHandler';

const router = express.Router();

const createBookingSchema = Joi.object({
    type: Joi.string().valid('truck', 'van').required(),
    weight: Joi.number().required(),
    pickupAddress: Joi.string().required(),
    dropoffAddress: Joi.string().required(),
    date: Joi.date().required(),
    notes: Joi.string().optional(),
});

const updateBookingSchema = Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'in_progress', 'completed', 'cancelled').optional(),
    notes: Joi.string().optional(),
});

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', protect, validate(createBookingSchema), async (req, res, next) => {
    try {
        const booking = await Booking.create({
            ...req.body,
            userId: req.user!.id,
        });
        res.status(201).json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/bookings
// @desc    Get all bookings for current user
// @access  Private
router.get('/', protect, async (req, res, next) => {
    try {
        const bookings = await Booking.find({ userId: req.user!.id }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
    try {
        const booking = await Booking.findOne({ _id: req.params.id, userId: req.user!.id });
        if (!booking) {
            return next(new AppError('Booking not found', 404));
        }
        res.json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', protect, validate(updateBookingSchema), async (req, res, next) => {
    try {
        const booking = await Booking.findOneAndUpdate(
            { _id: req.params.id, userId: req.user!.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!booking) {
            return next(new AppError('Booking not found', 404));
        }

        res.json(booking);
    } catch (error) {
        next(error);
    }
});

export default router;
