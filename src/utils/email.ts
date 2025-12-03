import { IUser } from '../models/User';

// Mock email service - replace with Nodemailer/SendGrid in production
export const sendEmail = async (to: string, subject: string, html: string) => {
    console.log('=================================================');
    console.log(`📧 SENDING EMAIL TO: ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log('CONTENT:');
    console.log(html);
    console.log('=================================================');
    return true;
};

export const sendVerificationEmail = async (user: IUser, token: string) => {
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${token}`;

    const html = `
    <h1>Verify your email</h1>
    <p>Hi ${user.name},</p>
    <p>Please click the link below to verify your email address:</p>
    <a href="${verificationUrl}">${verificationUrl}</a>
    <p>This link expires in 24 hours.</p>
  `;

    await sendEmail(user.email, 'Verify your email - Go Pick Up', html);
};

export const sendPasswordResetEmail = async (user: IUser, token: string) => {
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

    const html = `
    <h1>Reset your password</h1>
    <p>Hi ${user.name},</p>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetUrl}">${resetUrl}</a>
    <p>This link expires in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

    await sendEmail(user.email, 'Reset your password - Go Pick Up', html);
};
