import { IsString, IsOptional } from 'class-validator';

export class UpdateVariantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  createdBy?: string;
}
