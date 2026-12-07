import {
  IsInt, IsNotEmpty, IsNumberString, IsString, Length, MaxLength, Min,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  author: string;

  @IsString()
  @Length(13, 13)
  @IsNumberString()
  isbn: string;

  @IsInt()
  @Min(1)
  totalCopies: number;
}
