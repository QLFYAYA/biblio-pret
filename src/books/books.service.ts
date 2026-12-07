import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Book } from './book.entity';
import { Loan } from '../loans/loan.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private readonly books: Repository<Book>,
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
  ) {}

  async create(dto: CreateBookDto): Promise<Book> {
    await this.assertIsbnFree(dto.isbn);
    const book = this.books.create({ ...dto, availableCopies: dto.totalCopies });
    return this.books.save(book);
  }

  findAll(): Promise<Book[]> {
    return this.books.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.books.findOne({ where: { id } });
    if (!book) throw new NotFoundException(`Livre ${id} introuvable`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);
    if (dto.isbn !== undefined && dto.isbn !== book.isbn) {
      await this.assertIsbnFree(dto.isbn);
    }
    if (dto.totalCopies !== undefined) {
      const onLoan = book.totalCopies - book.availableCopies;
      if (dto.totalCopies < onLoan) {
        throw new ConflictException('Le nombre total est inférieur aux exemplaires en prêt');
      }
      book.availableCopies += dto.totalCopies - book.totalCopies;
    }
    Object.assign(book, dto);
    return this.books.save(book);
  }

  async remove(id: number): Promise<void> {
    const book = await this.findOne(id);
    const activeLoans = await this.loans.count({
      where: { book: { id }, returnedAt: IsNull() },
    });
    if (activeLoans > 0) {
      throw new ConflictException('Suppression impossible : un emprunt est en cours'); // RM10
    }
    await this.books.remove(book);
  }

  private async assertIsbnFree(isbn: string): Promise<void> {
    const existing = await this.books.findOne({ where: { isbn } });
    if (existing) throw new ConflictException('ISBN déjà enregistré');
  }
}
