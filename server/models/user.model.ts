import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false }, // 'select: false' prevents password from being returned in queries by default
}, {
  timestamps: true,
});

// Fix: Replaced the middleware function with a promise-based async function that does not use the `next` callback.
// This is the modern Mongoose practice for async middleware and resolves the "not callable" type errors.
// Hash password before saving the user model
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    // If an error occurs during hashing, we should throw it to prevent saving a user with an unhashed password.
    // Mongoose's async middleware will catch this and stop the save operation.
    if (error instanceof Error) {
        throw error;
    }
    throw new Error(String(error));
  }
});

// Method to compare entered password with hashed password
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

export const User = model<IUser>('User', UserSchema);