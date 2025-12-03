import { IUser } from '../models/User';

declare global {
    namespace Express {
        interface User {
            id?: string;
            role?: string;
            email?: string;
            name?: string;
            // Allow other properties from IUser but make them optional if we don't fetch full user
            [key: string]: any;
        }
    }
}
