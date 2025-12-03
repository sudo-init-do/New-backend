import jwt from 'jsonwebtoken';

const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '7d';
const EMAIL_VERIF_EXPIRES = '24h';
const RESET_EXPIRES = '1h';

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
}

const SECRET = process.env.JWT_SECRET;

export const signAccessToken = (payload: object) => {
    return jwt.sign(payload, SECRET, { expiresIn: ACCESS_EXPIRES });
};

export const signRefreshToken = (payload: object) => {
    return jwt.sign(payload, SECRET, { expiresIn: REFRESH_EXPIRES });
};

export const signEmailVerificationToken = (payload: object) => {
    return jwt.sign(payload, SECRET, { expiresIn: EMAIL_VERIF_EXPIRES });
};

export const signPasswordResetToken = (payload: object) => {
    return jwt.sign(payload, SECRET, { expiresIn: RESET_EXPIRES });
};

export const verifyToken = (token: string) => {
    try {
        return jwt.verify(token, SECRET);
    } catch (error) {
        return null;
    }
};
