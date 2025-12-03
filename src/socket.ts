import { Server, Socket } from 'socket.io';
import { verifyToken } from './utils/jwt';
import Message from './models/Message';

export const setupSocket = (io: Server) => {
    io.use((socket: Socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }
        try {
            const decoded = verifyToken(token);
            if (!decoded) {
                return next(new Error('Authentication error'));
            }
            (socket as any).user = decoded;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket: Socket) => {
        const userId = (socket as any).user.sub;
        console.log('User connected:', userId);

        socket.on('join_booking', (bookingId: string) => {
            socket.join(bookingId);
            console.log(`User ${userId} joined room: ${bookingId}`);
        });

        socket.on('leave_booking', (bookingId: string) => {
            socket.leave(bookingId);
            console.log(`User ${userId} left room: ${bookingId}`);
        });

        // Driver sends location update
        socket.on('update_location', (data: { bookingId: string; lat: number; lng: number }) => {
            const { bookingId, lat, lng } = data;
            // Broadcast to everyone in the room (including the sender, or use socket.to() to exclude sender)
            // Usually the user wants to see the driver moving
            io.to(bookingId).emit('location_updated', { driverId: userId, lat, lng });
        });

        socket.on('send_message', async (data: { bookingId: string; text: string }) => {
            const { bookingId, text } = data;

            // Save to DB
            try {
                const message = await Message.create({ bookingId, userId, text });
                // Emit to room
                io.to(bookingId).emit('receive_message', message);
            } catch (error) {
                console.error('Error saving message:', error);
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', userId);
        });
    });
};
