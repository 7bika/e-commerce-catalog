import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Variant } from '../entities/variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    private dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    return this.dataSource.transaction(async manager => {
      //  the next index
      const maxIndex = await manager
        .createQueryBuilder(Product, 'product')
        .select('MAX(product.index)', 'maxIndex')
        .getRawOne();

      const nextIndex = (maxIndex?.maxIndex || 0) + 1;

      const product = manager.create(Product, {
        ...createProductDto,
        index: nextIndex,
      });

      return manager.save(product);
    });
  }

  // find all products
  async findAll(): Promise<Product[]> {
    return this.productRepository.find({
      relations: ['variants'],
      order: { index: 'ASC' },
    });
  }

  // find one product by id
  async findOne(id: string): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { id },
      relations: ['variants'],
    });
  }

  // update product
  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    await this.productRepository.update(id, updateProductDto);
    const product = await this.findOne(id);
    if (!product) {
      throw new Error('Product not found');
    }
    return product;
  }

  // delete product and reindex remaining products and their variants
  async remove(id: string): Promise<void> {
    return this.dataSource.transaction(async manager => {
      // get the product to be deleted
      const productToDelete = await manager.findOne(Product, { where: { id } });
      if (!productToDelete) {
        throw new Error('Product not found');
      }

      // delete the product (variants will be cascade deleted)
      await manager.delete(Product, id);

      // index remaining products
      const remainingProducts = await manager.find(Product, {
        order: { index: 'ASC' },
      });

      // update indices to remove gaps
      for (let i = 0; i < remainingProducts.length; i++) {
        const newIndex = i + 1;
        if (remainingProducts[i].index !== newIndex) {
          await manager.update(Product, remainingProducts[i].id, { index: newIndex });

          // update SKU codes for all variants of this product
          const variants = await manager.find(Variant, {
            where: { productId: remainingProducts[i].id },
            order: { index: 'ASC' },
          });

          for (const variant of variants) {
            const newSkuCode = `${newIndex}_${variant.index}`;
            await manager.update(Variant, variant.id, { skuCode: newSkuCode });
          }
        }
      }
    });
  }
}
