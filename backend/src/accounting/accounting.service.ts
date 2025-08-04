import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';

@Injectable()
export class AccountingService {
    constructor(
        @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
        @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    ) { }

    async getSalesReport(startDate?: Date, endDate?: Date) {
        const matchStage: any = { status: 'completed' };

        if (startDate && endDate) {
            matchStage.createdAt = {
                $gte: startDate,
                $lte: endDate,
            };
        }

        const salesData = await this.orderModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' },
                    },
                    totalSales: { $sum: '$total' },
                    orderCount: { $sum: 1 },
                    averageOrderValue: { $avg: '$total' },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
        ]);

        return salesData;
    }

    async getPaymentMethodReport(startDate?: Date, endDate?: Date) {
        const matchStage: any = { status: 'completed' };

        if (startDate && endDate) {
            matchStage.createdAt = {
                $gte: startDate,
                $lte: endDate,
            };
        }

        const paymentData = await this.orderModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$paymentMethod',
                    totalAmount: { $sum: '$total' },
                    orderCount: { $sum: 1 },
                },
            },
        ]);

        return paymentData;
    }

    async getTopSellingProducts(limit: number = 10) {
        const topProducts = await this.orderModel.aggregate([
            { $match: { status: 'completed' } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.productId',
                    productName: { $first: '$items.name' },
                    totalQuantity: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                },
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: limit },
        ]);

        return topProducts;
    }

    async getInventoryValue() {
        const inventoryValue = await this.productModel.aggregate([
            {
                $group: {
                    _id: null,
                    totalValue: { $sum: { $multiply: ['$price', '$stockQuantity'] } },
                    totalItems: { $sum: '$stockQuantity' },
                    productCount: { $sum: 1 },
                },
            },
        ]);

        return inventoryValue[0] || { totalValue: 0, totalItems: 0, productCount: 0 };
    }

    async getLowStockProducts(threshold: number = 10) {
        const lowStockProducts = await this.productModel.find({
            stockQuantity: { $lte: threshold },
        }).select('name stockQuantity price category');

        return lowStockProducts;
    }

    async getDailyRevenue(days: number = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const dailyRevenue = await this.orderModel.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' },
                    },
                    revenue: { $sum: '$total' },
                    orders: { $sum: 1 },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
        ]);

        return dailyRevenue;
    }

    async getBalanceSheet() {
        const totalRevenue = await this.orderModel.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$total' } } },
        ]);

        const inventoryValue = await this.getInventoryValue();

        return {
            assets: {
                cash: totalRevenue[0]?.total || 0,
                inventory: inventoryValue.totalValue,
                totalAssets: (totalRevenue[0]?.total || 0) + inventoryValue.totalValue,
            },
            inventory: {
                totalItems: inventoryValue.totalItems,
                productCount: inventoryValue.productCount,
                averageValue: inventoryValue.totalValue / inventoryValue.productCount || 0,
            },
        };
    }
} 