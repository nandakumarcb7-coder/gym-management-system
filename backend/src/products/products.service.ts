import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findAll() {
    try {
      const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      return { success: true, data: products };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch products' });
    }
  }

  async findOne(id: number) {
    try {
      const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!product) throw new NotFoundException({ success: false, message: 'Product not found' });
      return { success: true, data: product };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch product' });
    }
  }

  async create(createProductDto: Partial<Product>) {
    try {
      const product = this.productRepo.create({
        ...createProductDto,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedProduct = await this.productRepo.save(product);
      return { success: true, data: savedProduct, message: 'Product created successfully' };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to create product' });
    }
  }

  async update(id: number, updateProductDto: Partial<Product>) {
    try {
      const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!product) throw new NotFoundException({ success: false, message: 'Product not found' });

      await this.productRepo.update(id, updateProductDto);
      const updatedProduct = await this.productRepo.findOne({ where: { id } });
      return { success: true, data: updatedProduct, message: 'Product updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to update product' });
    }
  }

  async remove(id: number) {
    try {
      const result = await this.productRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
      if (result.affected === 0) throw new NotFoundException({ success: false, message: 'Product not found' });
      return { success: true, message: 'Product deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete product' });
    }
  }

  async sellProduct(id: number, quantity: number = 1) {
    try {
      const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!product) throw new NotFoundException({ success: false, message: 'Product not found' });

      if (product.stock < quantity) {
        throw new BadRequestException({ success: false, message: 'Insufficient stock' });
      }

      product.stock -= quantity;
      await this.productRepo.save(product);

      return { success: true, data: product, message: `Sold ${quantity} unit(s)` };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to sell product' });
    }
  }
}
