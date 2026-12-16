import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductDto } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
  ) {}

  async findAll(query: QueryProductsDto) {
    return this.paginate(query, false);
  }

  /** 管理端列表：包含已下架商品 */
  async findAllForAdmin(query: QueryProductsDto) {
    return this.paginate(query, true);
  }

  async findOne(id: number): Promise<ProductDto> {
    const product = await this.repo.findOne({
      where: { id, isActive: true },
    });
    if (!product) throw new NotFoundException('商品不存在');
    return this.toDto(product);
  }

  /** 下单时取真实实体（价格/库存），不对外暴露 */
  async findEntityById(id: number): Promise<Product> {
    const product = await this.repo.findOne({
      where: { id, isActive: true },
    });
    if (!product) throw new NotFoundException('商品不存在');
    return product;
  }

  async categories(): Promise<string[]> {
    const rows = await this.repo
      .createQueryBuilder('p')
      .select('DISTINCT p.category', 'category')
      .where('p.isActive = :active', { active: true })
      .orderBy('category', 'ASC')
      .getRawMany<{ category: string }>();
    return rows.map((row) => row.category);
  }

  async create(dto: CreateProductDto): Promise<ProductDto> {
    const product = this.repo.create({
      name: dto.name,
      description: dto.description ?? null,
      price: dto.price,
      stock: dto.stock,
      category: dto.category,
      imageUrl: dto.imageUrl ?? null,
      isActive: dto.isActive ?? true,
    });
    return this.toDto(await this.repo.save(product));
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductDto> {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('商品不存在');

    Object.assign(product, dto);
    return this.toDto(await this.repo.save(product));
  }

  async remove(id: number): Promise<void> {
    const result = await this.repo.delete({ id });
    if (!result.affected) throw new NotFoundException('商品不存在');
  }

  private async paginate(query: QueryProductsDto, includeInactive: boolean) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.repo.createQueryBuilder('p');
    if (!includeInactive) {
      qb.where('p.isActive = :active', { active: true });
    }

    if (query.q) {
      qb.andWhere('(p.name LIKE :keyword OR p.description LIKE :keyword)', {
        keyword: `%${query.q}%`,
      });
    }
    if (query.category) {
      qb.andWhere('p.category = :category', { category: query.category });
    }

    qb.orderBy('p.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      data: items.map((item) => this.toDto(item)),
      meta: {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    };
  }

  private toDto(product: Product): ProductDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      createdAt: product.createdAt,
    };
  }
}
