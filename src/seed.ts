import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Booking from './models/Booking';

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('MongoDB Connected for Seeding');

        // Clear existing data
        await User.deleteMany({});
        await Booking.deleteMany({});

        // Create Users
        const user1 = await User.create({
            name: 'John Doe',
            email: 'john@example.com',
            password: '$2b$10$YourHashedPasswordHere', // Mock hash
            phone: '1234567890',
        });

        const user2 = await User.create({
            name: 'Jane Smith',
            email: 'jane@example.com',
            password: '$2b$10$YourHashedPasswordHere',
            phone: '0987654321',
        });

        // Create Bookings
        await Booking.create({
            userId: user1._id,
            type: 'truck',
            weight: 500,
            pickupAddress: '123 Main St',
            dropoffAddress: '456 Elm St',
            date: new Date(),
            status: 'pending',
            notes: 'Fragile items',
        });

        await Booking.create({
            userId: user2._id,
            type: 'van',
            weight: 200,
            pickupAddress: '789 Oak St',
            dropoffAddress: '101 Pine St',
            date: new Date(),
            status: 'confirmed',
        });

        console.log('Data Seeded Successfully');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
