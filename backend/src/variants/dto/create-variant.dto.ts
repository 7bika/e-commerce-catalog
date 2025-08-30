import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateVariantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsString()
  createdBy?: string = 'system';
}
