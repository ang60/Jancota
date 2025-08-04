import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    ) { }

    async create(createOrderDto: any): Promise<Order> {
        const createdOrder = new this.orderModel(createOrderDto);
        return createdOrder.save();
    }

    async findAll(): Promise<Order[]> {
        return this.orderModel.find().sort({ createdAt: -1 }).exec();
    }

    async findOne(id: string): Promise<Order> {
        return this.orderModel.findById(id).exec();
    }

    async update(id: string, updateOrderDto: any): Promise<Order> {
        return this.orderModel.findByIdAndUpdate(id, updateOrderDto, { new: true }).exec();
    }

    async remove(id: string): Promise<Order> {
        return this.orderModel.findByIdAndDelete(id).exec();
    }

    async findByStatus(status: string): Promise<Order[]> {
        return this.orderModel.find({ status }).sort({ createdAt: -1 }).exec();
    }

    async getOrderStats(): Promise<any> {
        const totalOrders = await this.orderModel.countDocuments();
        const pendingOrders = await this.orderModel.countDocuments({ status: 'pending' });
        const completedOrders = await this.orderModel.countDocuments({ status: 'completed' });
        const totalRevenue = await this.orderModel.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);

        return {
            totalOrders,
            pendingOrders,
            completedOrders,
            totalRevenue: totalRevenue[0]?.total || 0
        };
    }
}
