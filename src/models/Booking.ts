import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
    userId: mongoose.Types.ObjectId;
    driverId?: mongoose.Types.ObjectId;
    type: 'truck' | 'van';
    weight: number;
    pickupAddress: string;
    pickupLocation?: {
        lat: number;
        lng: number;
    };
    dropoffAddress: string;
    dropoffLocation?: {
        lat: number;
        lng: number;
    };
    date: Date;
    status: 'pending' | 'confirmed' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
    price?: number;
    notes?: string;
    rating?: number;
    review?: string;
    createdAt: Date;
    updatedAt: Date;
}

const BookingSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    driverId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    type: { type: String, enum: ['truck', 'van'], required: true },
    weight: { type: Number, required: true },
    pickupAddress: { type: String, required: true },
    pickupLocation: {
        lat: Number,
        lng: Number
    },
    dropoffAddress: { type: String, required: true },
    dropoffLocation: {
        lat: Number,
        lng: Number
    },
    date: { type: Date, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'],
        default: 'pending'
    },
    price: { type: Number },
    notes: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String }
}, { timestamps: true });

export default mongoose.model<IBooking>('Booking', BookingSchema);
