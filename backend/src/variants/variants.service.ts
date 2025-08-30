import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Variant } from '../entities/variant.entity';
import { Product } from '../entities/product.entity';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Injectable()
export class VariantsService {
  constructor(
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private dataSource: DataSource,
  ) {}

  async create(createVariantDto: CreateVariantDto): Promise<Variant> {
    return this.dataSource.transaction(async manager => {
      // verifying if the  product exists and getting its index
      const product = await manager.findOne(Product, {
        where: { id: createVariantDto.productId },
      });

      if (!product) {
        throw new Error('Product not found');
      }

      // get the next index for this product's variants
      const maxIndex = await manager
        .createQueryBuilder(Variant, 'variant')
        .select('MAX(variant.index)', 'maxIndex')
        .where('variant.productId = :productId', { productId: createVariantDto.productId })
        .getRawOne();

      const nextIndex = (maxIndex?.maxIndex || 0) + 1;
      const skuCode = `${product.index}_${nextIndex}`;

      const variant = manager.create(Variant, {
        ...createVariantDto,
        index: nextIndex,
        skuCode,
      });

      return manager.save(variant);
    });
  }

  // find all products
  async findAll(options?: {
    search?: string;
    createdBy?: string;
    sortBy?: 'index' | 'name';
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<Variant[]> {
    const queryBuilder = this.variantRepository
      .createQueryBuilder('variant')
      .leftJoinAndSelect('variant.product', 'product');

    // search
    if (options?.search) {
      queryBuilder.where('(variant.name ILIKE :search OR variant.skuCode ILIKE :search)', {
        search: `%${options.search}%`,
      });
    }

    // filter by created by
    if (options?.createdBy) {
      queryBuilder.andWhere('variant.createdBy = :createdBy', {
        createdBy: options.createdBy,
      });
    }

    // sorting
    const sortBy = options?.sortBy || 'index';
    const sortOrder = options?.sortOrder || 'ASC';
    queryBuilder.orderBy(`variant.${sortBy}`, sortOrder);

    return queryBuilder.getMany();
  }

  // find variants by product
  async findByProduct(productId: string): Promise<Variant[]> {
    return this.variantRepository.find({
      where: { productId },
      relations: ['product'],
      order: { index: 'ASC' },
    });
  }

  // find one variant by id
  async findOne(id: string): Promise<Variant | null> {
    return this.variantRepository.findOne({
      where: { id },
      relations: ['product'],
    });
  }

  // update variant
  async update(id: string, updateVariantDto: UpdateVariantDto): Promise<Variant> {
    await this.variantRepository.update(id, updateVariantDto);
    const variant = await this.findOne(id);
    if (!variant) {
      throw new Error('Variant not found');
    }
    return variant;
  }

  async remove(id: string): Promise<void> {
    return this.dataSource.transaction(async manager => {
      // get the variant to be deleted
      const variantToDelete = await manager.findOne(Variant, {
        where: { id },
        relations: ['product'],
      });

      if (!variantToDelete) {
        throw new Error('Variant not found');
      }

      const { productId } = variantToDelete;

      // delete the variant
      await manager.delete(Variant, id);

      // reindex remaining variants for this product
      const remainingVariants = await manager.find(Variant, {
        where: { productId },
        relations: ['product'],
        order: { index: 'ASC' },
      });

      // update indices and SKU codes to remove gaps
      for (let i = 0; i < remainingVariants.length; i++) {
        const newIndex = i + 1;
        const variant = remainingVariants[i];

        if (variant.index !== newIndex) {
          const newSkuCode = `${variant.product.index}_${newIndex}`;
          await manager.update(Variant, variant.id, {
            index: newIndex,
            skuCode: newSkuCode,
          });
        }
      }
    });
  }
}
