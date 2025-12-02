import express from 'express';
import axios from 'axios';
import { AppError } from '../utils/errorHandler';

const router = express.Router();

// @route   GET /api/maps/geocode
// @desc    Geocode an address
// @access  Public (or Private if you want to restrict usage)
router.get('/geocode', async (req, res, next) => {
    try {
        const { address } = req.query;
        if (!address) {
            return next(new AppError('Address is required', 400));
        }

        const response = await axios.get(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
                address as string
            )}&key=${process.env.GOOGLE_MAPS_KEY}`
        );

        if (response.data.status !== 'OK') {
            return next(new AppError(`Google Maps Error: ${response.data.status}`, 400));
        }

        res.json(response.data.results);
    } catch (error) {
        next(new AppError('Failed to fetch geocode data', 500));
    }
});

export default router;
