import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';


@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // --- Signup ---
  async signup(name: string, email: string, password: string, role = 'user') {
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) throw new UnauthorizedException('Email already exists');

    const hashed = await bcrypt.hash(password, 10);
    const newUser = new this.userModel({ name, email, password: hashed, role });
    await newUser.save();

    const obj = newUser.toObject();
    delete obj.password;

    return { message: 'User registered successfully', user: obj };
  }

  // --- Login ---
  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const valid = await this.validatePassword(password, user);
    if (!valid) throw new UnauthorizedException('Invalid email or password');

    const payload = { 
      sub: user.id, 
      name: user.name, 
      email: user.email,
      role: user.role,
      profileImage: user.profileImage 
    };
    const secret = process.env.JWT_SECRET || 'secretKey';
    const token = jwt.sign(payload, secret, { expiresIn: '1d' });

    return { message: 'Login successful', token };
  }






  // --- Admin only: delete user ---
  async deleteUser(id: string) {
    await this.userModel.findByIdAndDelete(id);
    return { message: 'User deleted successfully' };
  }

  // --- Get all users ---
  async getAllUsers() {
    return this.userModel.find().select('-password');
  }

  // --- Update profile ---
  async updateProfile(
    userId: string, 
    updates: { name?: string; email?: string; password?: string; profileImage?: string }
  ): Promise<{ user: UserDocument; token: string; profileImage?: string }> {
    const updateData: any = {};

    if (updates.name) updateData.name = updates.name;
    if (updates.email) updateData.email = updates.email;
    if (updates.password) updateData.password = await bcrypt.hash(updates.password, 10);
    if (updates.profileImage) updateData.profileImage = updates.profileImage;

    const user = await this.userModel.findByIdAndUpdate(userId, updateData, { new: true });
    if (!user) throw new UnauthorizedException('User not found');

    const payload = { 
      sub: user.id, 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      profileImage: user.profileImage 
    };

    const secret = process.env.JWT_SECRET || 'secretKey';
    const token = jwt.sign(payload, secret, { expiresIn: '1d' });

    return { user, token, profileImage: user.profileImage };
  }

  // --- Find user by ID ---
  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id);
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  // --- Validate password ---
  async validatePassword(password: string, user: UserDocument): Promise<boolean> {
    if (!user.password) {
      throw new Error('Password is missing for the user'); // Handle undefined password
    }

    const valid = await bcrypt.compare(password, user.password); // Compare passwords
    return valid;
  }

  /**
   * Create a user with a backend-generated password.
   * This uses the existing signup flow so password hashing, validation and DB save stay unchanged.
   */


  async createUser(name: string, email: string) {
    // generate a reasonably strong random password (stored hashed by your signup logic)
    const randomPassword = Math.random().toString(36).slice(2, 12); // 10 chars
    // call existing signup method (assumes it accepts name,email,password,role)
    return this.signup(name, email, randomPassword, 'user');
  }

  /**
   * Change password: verifies current password then updates to new hashed password.
   */





  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');

    // compare current password (guard against empty stored password)
    const match = await bcrypt.compare(currentPassword, user.password || '');
    if (!match) throw new UnauthorizedException('Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.userModel.findByIdAndUpdate(userId, { password: hashed });

    return { message: 'Password changed' };
  }

  
}
