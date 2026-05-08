"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("./entities/product.entity");
let ProductsService = class ProductsService {
    productRepo;
    DEFAULT_GYM_ID = 1;
    constructor(productRepo) {
        this.productRepo = productRepo;
    }
    async findAll() {
        try {
            const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
            return { success: true, data: products };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch products' });
        }
    }
    async findOne(id) {
        try {
            const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!product)
                throw new common_1.NotFoundException({ success: false, message: 'Product not found' });
            return { success: true, data: product };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch product' });
        }
    }
    async create(createProductDto) {
        try {
            const product = this.productRepo.create({
                ...createProductDto,
                gymId: this.DEFAULT_GYM_ID,
            });
            const savedProduct = await this.productRepo.save(product);
            return { success: true, data: savedProduct, message: 'Product created successfully' };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to create product' });
        }
    }
    async update(id, updateProductDto) {
        try {
            const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!product)
                throw new common_1.NotFoundException({ success: false, message: 'Product not found' });
            await this.productRepo.update(id, updateProductDto);
            const updatedProduct = await this.productRepo.findOne({ where: { id } });
            return { success: true, data: updatedProduct, message: 'Product updated successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to update product' });
        }
    }
    async remove(id) {
        try {
            const result = await this.productRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
            if (result.affected === 0)
                throw new common_1.NotFoundException({ success: false, message: 'Product not found' });
            return { success: true, message: 'Product deleted successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to delete product' });
        }
    }
    async sellProduct(id, quantity = 1) {
        try {
            const product = await this.productRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!product)
                throw new common_1.NotFoundException({ success: false, message: 'Product not found' });
            if (product.stock < quantity) {
                throw new common_1.BadRequestException({ success: false, message: 'Insufficient stock' });
            }
            product.stock -= quantity;
            await this.productRepo.save(product);
            return { success: true, data: product, message: `Sold ${quantity} unit(s)` };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to sell product' });
        }
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProductsService);
//# sourceMappingURL=products.service.js.map