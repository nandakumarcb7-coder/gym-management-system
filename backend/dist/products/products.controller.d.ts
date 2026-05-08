import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(): Promise<{
        success: boolean;
        data: Product[];
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: Product;
    }>;
    create(createProductDto: Partial<Product>): Promise<{
        success: boolean;
        data: Product;
        message: string;
    }>;
    update(id: string, updateProductDto: Partial<Product>): Promise<{
        success: boolean;
        data: Product | null;
        message: string;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    sell(id: string, quantity?: number): Promise<{
        success: boolean;
        data: Product;
        message: string;
    }>;
}
