import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
export declare class ProductsService {
    private readonly productRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(productRepo: Repository<Product>);
    findAll(): Promise<{
        success: boolean;
        data: Product[];
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: Product;
    }>;
    create(createProductDto: Partial<Product>): Promise<{
        success: boolean;
        data: Product;
        message: string;
    }>;
    update(id: number, updateProductDto: Partial<Product>): Promise<{
        success: boolean;
        data: Product | null;
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    sellProduct(id: number, quantity?: number): Promise<{
        success: boolean;
        data: Product;
        message: string;
    }>;
}
