import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @Get()
    findAll() {
        return this.productsService.findAll();
    }

    @Get('categories')
    getCategories() {
        return this.productsService.getCategories();
    }

    @Get('category/:category')
    findByCategory(@Param('category') category: string) {
        return this.productsService.findByCategory(category);
    }

    @Get('test-barcodes')
    async testBarcodes() {
        const products = await this.productsService.findAll();
        const productsWithBarcodes = products.filter(p => p.barcode);
        return {
            totalProducts: products.length,
            productsWithBarcodes: productsWithBarcodes.length,
            sampleBarcodes: productsWithBarcodes.slice(0, 3).map(p => ({
                name: p.name,
                barcode: p.barcode,
                barcodeType: p.barcodeType
            }))
        };
    }

    @Get('barcode/:barcode')
    async findByBarcode(@Param('barcode') barcode: string) {
        const product = await this.productsService.findByBarcode(barcode);
        if (!product) {
            throw new NotFoundException(`Product with barcode ${barcode} not found`);
        }
        return product;
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.productsService.findOne(id);
    }

    @Post()
    create(@Body() createProductDto: any) {
        return this.productsService.create(createProductDto);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateProductDto: any) {
        return this.productsService.update(id, updateProductDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.productsService.remove(id);
    }

    @Post('seed')
    seedData() {
        return this.productsService.seedData();
    }
}
