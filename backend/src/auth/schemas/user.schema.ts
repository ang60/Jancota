import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
    ADMIN = 'admin',
    TELLER = 'teller',
    ACCOUNTANT = 'accountant',
    MANAGER = 'manager'
}

export enum Permission {
    // Product permissions
    CREATE_PRODUCT = 'create_product',
    READ_PRODUCT = 'read_product',
    UPDATE_PRODUCT = 'update_product',
    DELETE_PRODUCT = 'delete_product',

    // Order permissions
    CREATE_ORDER = 'create_order',
    READ_ORDER = 'read_order',
    UPDATE_ORDER = 'update_order',
    DELETE_ORDER = 'delete_order',

    // User permissions
    CREATE_USER = 'create_user',
    READ_USER = 'read_user',
    UPDATE_USER = 'update_user',
    DELETE_USER = 'delete_user',

    // Report permissions
    VIEW_SALES_REPORTS = 'view_sales_reports',
    VIEW_INVENTORY_REPORTS = 'view_inventory_reports',
    VIEW_ACCOUNTING_REPORTS = 'view_accounting_reports',

    // System permissions
    MANAGE_SYSTEM_SETTINGS = 'manage_system_settings',
    VIEW_AUDIT_LOGS = 'view_audit_logs'
}

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, unique: true })
    username: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true })
    email: string;

    @Prop({ required: true })
    fullName: string;

    @Prop({ enum: UserRole, default: UserRole.TELLER })
    role: UserRole;

    @Prop({ type: [String], enum: Permission, default: [] })
    permissions: Permission[];

    @Prop({ default: true })
    isActive: boolean;

    @Prop()
    lastLogin: Date;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    createdBy: Types.ObjectId;
}

export const UserSchema = SchemaFactory.createForClass(User); 