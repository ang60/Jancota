import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ _id: false })
export class OrderItem {
    @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
    productId: Types.ObjectId;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    quantity: number;

    @Prop({ required: true })
    category: string;

    @Prop({ required: true })
    image: string;
}

@Schema({ timestamps: true })
export class Order {
    @Prop({ type: [OrderItem], required: true })
    items: OrderItem[];

    @Prop({ required: true })
    subtotal: number;

    @Prop({ required: true })
    total: number;

    @Prop({ default: 'pending' })
    status: string;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    userId: Types.ObjectId;

    @Prop()
    customerName: string;

    @Prop()
    customerPhone: string;

    @Prop({ enum: ['cash', 'mpesa', 'card'], default: 'cash' })
    paymentMethod: string;

    @Prop()
    paymentReference: string;

    @Prop()
    notes: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order); 