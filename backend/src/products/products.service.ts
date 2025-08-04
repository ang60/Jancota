import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsService {
    constructor(
        @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    ) { }

    async findAll(): Promise<Product[]> {
        return this.productModel.find({ isActive: true }).exec();
    }

    async findOne(id: string): Promise<Product> {
        return this.productModel.findById(id).exec();
    }

    async findByCategory(category: string): Promise<Product[]> {
        return this.productModel.find({ category, isActive: true }).exec();
    }

    async findByBarcode(barcode: string): Promise<Product | null> {
        const product = await this.productModel.findOne({ barcode, isActive: true }).exec();
        return product || null;
    }

    async create(createProductDto: any): Promise<Product> {
        const createdProduct = new this.productModel(createProductDto);
        return createdProduct.save();
    }

    async update(id: string, updateProductDto: any): Promise<Product> {
        return this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true }).exec();
    }

    async remove(id: string): Promise<Product> {
        return this.productModel.findByIdAndDelete(id).exec();
    }

    async seedData(): Promise<void> {
        const existingProducts = await this.productModel.countDocuments();
        if (existingProducts > 0) {
            console.log('Products already seeded, skipping...');
            return;
        }

        const seedProducts = [
            {
                name: 'Potatoes (seedling)',
                price: 650.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=150&fit=crop',
                category: 'Fresh Seedlings',
                stockQuantity: 100,
                description: 'Fresh potato seedlings for planting',
                barcode: '1234567890123',
                barcodeType: 'ean13'
            },
            {
                name: 'Tomatoes (seedling)',
                price: 650.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1546470427-e9b7c9c02eb5?w=200&h=150&fit=crop',
                category: 'Fresh Seedlings',
                stockQuantity: 150,
                description: 'Healthy tomato seedlings',
                barcode: '1234567890124',
                barcodeType: 'ean13'
            },
            {
                name: 'Sukumawiki (seedling)',
                price: 650.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200&h=150&fit=crop',
                category: 'Fresh Seedlings',
                stockQuantity: 80,
                description: 'Fresh sukumawiki seedlings',
                barcode: '1234567890125',
                barcodeType: 'ean13'
            },
            {
                name: 'Onion (seedling)',
                price: 650.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1518304175515-d129a1685e4d?w=200&h=150&fit=crop',
                category: 'Fresh Seedlings',
                stockQuantity: 120,
                description: 'Quality onion seedlings',
                barcode: '1234567890126',
                barcodeType: 'ean13'
            },
            {
                name: 'Carrot (seedling)',
                price: 650.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200&h=150&fit=crop',
                category: 'Fresh Seedlings',
                stockQuantity: 90,
                description: 'Fresh carrot seedlings',
                barcode: '1234567890127',
                barcodeType: 'ean13'
            },
            {
                name: 'Maize Seeds',
                price: 1200.00,
                weight: '2 Kg',
                image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=200&h=150&fit=crop',
                category: 'Seeds',
                stockQuantity: 200,
                description: 'High-quality maize seeds',
                barcode: '1234567890128',
                barcodeType: 'ean13'
            },
            {
                name: 'Beans Seeds',
                price: 800.00,
                weight: '1 Kg',
                image: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=200&h=150&fit=crop',
                category: 'Seeds',
                stockQuantity: 150,
                description: 'Fresh bean seeds',
                barcode: '1234567890129',
                barcodeType: 'ean13'
            },
            {
                name: 'NPK Fertilizer',
                price: 2500.00,
                weight: '25 Kg',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=150&fit=crop',
                category: 'Fertilizer',
                stockQuantity: 50,
                description: 'Balanced NPK fertilizer',
                barcode: '1234567890130',
                barcodeType: 'ean13'
            },
            {
                name: 'Organic Manure',
                price: 1800.00,
                weight: '50 Kg',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=150&fit=crop',
                category: 'Fertilizer',
                stockQuantity: 75,
                description: 'Natural organic manure',
                barcode: '1234567890131',
                barcodeType: 'ean13'
            },
            {
                name: 'Garden Hoe',
                price: 1200.00,
                weight: '2 Kg',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=150&fit=crop',
                category: 'Equipment',
                stockQuantity: 30,
                description: 'Durable garden hoe',
                barcode: '1234567890132',
                barcodeType: 'ean13'
            },
            {
                name: 'Watering Can',
                price: 800.00,
                weight: '5 L',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=150&fit=crop',
                category: 'Equipment',
                stockQuantity: 40,
                description: 'Large capacity watering can',
                barcode: '1234567890133',
                barcodeType: 'ean13'
            },
            {
                name: 'Pesticide Spray',
                price: 1500.00,
                weight: '1 L',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=150&fit=crop',
                category: 'Pesticides',
                stockQuantity: 60,
                description: 'Effective pest control spray',
                barcode: '1234567890134',
                barcodeType: 'ean13'
            }
        ];

        await this.productModel.insertMany(seedProducts);
        console.log('Products seeded successfully!');
    }

    async getCategories(): Promise<string[]> {
        const categories = await this.productModel.distinct('category').exec();
        return categories.filter(category => category);
    }
}
