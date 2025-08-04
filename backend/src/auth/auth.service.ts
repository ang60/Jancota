import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>
    ) { }

    async register(username: string, email: string, password: string, fullName?: string, role?: string) {
        // Check if user already exists
        const existingUser = await this.userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            throw new ConflictException('Username or email already exists');
        }

        // Set default role and permissions based on role
        let defaultRole = role || 'teller';
        let defaultPermissions: string[] = [];

        switch (defaultRole) {
            case 'admin':
                defaultPermissions = [
                    'create_product', 'read_product', 'update_product', 'delete_product',
                    'create_order', 'read_order', 'update_order', 'delete_order',
                    'create_user', 'read_user', 'update_user', 'delete_user',
                    'view_sales_reports', 'view_inventory_reports', 'view_accounting_reports',
                    'manage_system_settings', 'view_audit_logs'
                ];
                break;
            case 'manager':
                defaultPermissions = [
                    'read_product', 'update_product',
                    'create_order', 'read_order', 'update_order',
                    'read_user',
                    'view_sales_reports', 'view_inventory_reports', 'view_accounting_reports'
                ];
                break;
            case 'accountant':
                defaultPermissions = [
                    'read_product',
                    'read_order',
                    'view_sales_reports', 'view_inventory_reports', 'view_accounting_reports'
                ];
                break;
            case 'teller':
            default:
                defaultPermissions = [
                    'read_product',
                    'create_order', 'read_order'
                ];
                break;
        }

        // Create new user
        const newUser = new this.userModel({
            username,
            email,
            password, // In production, hash this password
            fullName: fullName || username,
            role: defaultRole,
            permissions: defaultPermissions
        });

        await newUser.save();

        // Return user without password
        const { password: _, ...userWithoutPassword } = newUser.toObject();
        return {
            message: 'User registered successfully',
            user: userWithoutPassword
        };
    }

    async login(username: string, password: string) {
        console.log('AuthService: Login attempt', { username, password: password ? '***' : 'empty' });

        const user = await this.userModel.findOne({
            username,
            password // In production, compare hashed passwords
        });

        console.log('AuthService: User found', { user: user ? { _id: user._id, username: user.username } : null });

        if (!user) {
            console.log('AuthService: No user found with these credentials');
            throw new UnauthorizedException('Invalid credentials');
        }

        // Return user without password
        const { password: _, ...userWithoutPassword } = user.toObject();
        const response = {
            access_token: 'fake-jwt-token-' + user._id, // In production, generate real JWT
            user: userWithoutPassword
        };

        console.log('AuthService: Login successful', { userId: user._id, token: response.access_token });
        return response;
    }

    async validateToken(token: string) {
        console.log('AuthService: Validating token', { token: token.substring(0, 20) + '...' });

        // Extract user ID from the fake token
        const userId = token.replace('fake-jwt-token-', '');

        console.log('AuthService: Extracted userId', { userId });

        if (!userId) {
            console.log('AuthService: No userId found in token');
            throw new UnauthorizedException('Invalid token');
        }

        const user = await this.userModel.findById(userId).select('-password');

        console.log('AuthService: Found user', { user: user ? { _id: user._id, username: user.username } : null });

        if (!user) {
            console.log('AuthService: User not found');
            throw new UnauthorizedException('User not found');
        }

        return user;
    }

    async getAllUsers() {
        const users = await this.userModel.find().select('-password');
        return users;
    }
} 