import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    password?: string;
    googleId?: string;
    name: string;
    phone?: string;
    photoUrl?: string;
    pushToken?: string;
    createdAt: Date;
}

const UserSchema: Schema = new Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional if using OAuth
    googleId: { type: String },
    name: { type: String, required: true },
    phone: { type: String },
    photoUrl: { type: String },
    pushToken: { type: String },
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
