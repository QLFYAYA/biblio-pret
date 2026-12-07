import {
  IsInt, IsNotEmpty, IsNumberString, IsOptional, IsString, Length, MaxLength, Min,
} from 'class-validator';

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  author?: string;

  @IsOptional()
  @IsString()
  @Length(13, 13)
  @IsNumberString()
  isbn?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalCopies?: number;
}
