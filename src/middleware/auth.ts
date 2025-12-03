import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/errorHandler';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('Not authorized, no token', 401));
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyToken(token);

        if (!decoded) {
            return next(new AppError('Not authorized, token failed', 401));
        }

        // Attach user info to request
        // @ts-ignore
        req.user = {
            id: (decoded as any).sub,
            role: (decoded as any).role
        };

        next();
    } catch (error) {
        return next(new AppError('Not authorized, token failed', 401));
    }
};
