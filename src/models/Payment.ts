import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
    bookingId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    amount: number;
    currency: string;
    provider: 'stripe' | 'paypal';
    transactionId: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    createdAt: Date;
    updatedAt: Date;
}

const PaymentSchema: Schema = new Schema(
    {
        bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        provider: { type: String, enum: ['stripe', 'paypal'], required: true },
        transactionId: { type: String, required: true },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'pending'
        }
    },
    { timestamps: true }
);

export default mongoose.model<IPayment>('Payment', PaymentSchema);
