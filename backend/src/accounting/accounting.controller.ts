import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AccountingService } from './accounting.service';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../auth/schemas/user.schema';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('accounting')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AccountingController {
    constructor(private readonly accountingService: AccountingService) { }

    @Get('sales-report')
    @RequirePermissions(Permission.VIEW_SALES_REPORTS)
    async getSalesReport(
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.accountingService.getSalesReport(start, end);
    }

    @Get('payment-methods')
    @RequirePermissions(Permission.VIEW_SALES_REPORTS)
    async getPaymentMethodReport(
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.accountingService.getPaymentMethodReport(start, end);
    }

    @Get('top-selling-products')
    @RequirePermissions(Permission.VIEW_SALES_REPORTS)
    async getTopSellingProducts(@Query('limit') limit?: string) {
        const limitNum = limit ? parseInt(limit) : 10;
        return this.accountingService.getTopSellingProducts(limitNum);
    }

    @Get('inventory-value')
    @RequirePermissions(Permission.VIEW_INVENTORY_REPORTS)
    async getInventoryValue() {
        return this.accountingService.getInventoryValue();
    }

    @Get('low-stock-products')
    @RequirePermissions(Permission.VIEW_INVENTORY_REPORTS)
    async getLowStockProducts(@Query('threshold') threshold?: string) {
        const thresholdNum = threshold ? parseInt(threshold) : 10;
        return this.accountingService.getLowStockProducts(thresholdNum);
    }

    @Get('daily-revenue')
    @RequirePermissions(Permission.VIEW_ACCOUNTING_REPORTS)
    async getDailyRevenue(@Query('days') days?: string) {
        const daysNum = days ? parseInt(days) : 30;
        return this.accountingService.getDailyRevenue(daysNum);
    }

    @Get('balance-sheet')
    @RequirePermissions(Permission.VIEW_ACCOUNTING_REPORTS)
    async getBalanceSheet() {
        return this.accountingService.getBalanceSheet();
    }
} 