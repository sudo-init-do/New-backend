import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from './models/Message';

export const setupSocket = (io: Server) => {
    io.use((socket: Socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
            (socket as any).user = decoded;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket: Socket) => {
        console.log('User connected:', (socket as any).user.id);

        socket.on('join_booking', (bookingId: string) => {
            socket.join(bookingId);
            console.log(`User joined room: ${bookingId}`);
        });

        socket.on('send_message', async (data: { bookingId: string; text: string }) => {
            const { bookingId, text } = data;
            const userId = (socket as any).user.id;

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
            console.log('User disconnected');
        });
    });
};
