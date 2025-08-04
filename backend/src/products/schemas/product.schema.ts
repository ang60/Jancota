import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    weight: string;

    @Prop({ required: true })
    image: string;

    @Prop({ required: true })
    category: string;

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ default: 0 })
    stockQuantity: number;

    @Prop()
    description: string;

    @Prop({ unique: true, sparse: true })
    barcode: string;

    @Prop({ default: 'manual' })
    barcodeType: string; // 'manual', 'ean13', 'code128', etc.
}

export const ProductSchema = SchemaFactory.createForClass(Product); 