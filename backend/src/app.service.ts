import { Injectable, OnModuleInit } from '@nestjs/common';
import { ProductsService } from './products/products.service';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(private readonly productsService: ProductsService) { }

  async onModuleInit() {
    // Seed products data on application startup
    await this.productsService.seedData();
  }

  getHello(): string {
    return 'Jancota API is running!';
  }
}
