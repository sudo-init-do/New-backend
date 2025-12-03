import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errorHandler';

export const requireRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Unauthorized - Please log in', 401));
        }

        // @ts-ignore - role exists on user but typescript might complain if not fully typed yet
        const userRole = (req.user as any).role;

        if (!roles.includes(userRole)) {
            return next(new AppError('Forbidden - You do not have permission to perform this action', 403));
        }

        next();
    };
};
