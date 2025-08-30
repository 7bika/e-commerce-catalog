import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, NotFoundException, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VariantsService } from './variants.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Controller('variants')
@UseGuards(AuthGuard('jwt'))
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Post()
  create(@Body() createVariantDto: CreateVariantDto) {
    return this.variantsService.create(createVariantDto);
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('createdBy') createdBy?: string,
    @Query('sortBy') sortBy?: 'index' | 'name',
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    return this.variantsService.findAll({
      search,
      createdBy,
      sortBy,
      sortOrder,
    });
  }

  @Get('by-product/:productId')
  findByProduct(@Param('productId') productId: string) {
    return this.variantsService.findByProduct(productId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const variant = await this.variantsService.findOne(id);
    if (!variant) {
      throw new NotFoundException('Variant not found');
    }
    return variant;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateVariantDto: UpdateVariantDto) {
    return this.variantsService.update(id, updateVariantDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.variantsService.remove(id);
  }
}
