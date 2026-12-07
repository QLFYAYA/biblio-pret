import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Book } from '../books/book.entity';
import { Member, MemberStatus } from '../members/member.entity';
import { addDays, DUE_DAYS } from '../common/date.util';
import { CreateLoanDto } from './dto/create-loan.dto';
import { Loan } from './loan.entity';

const MAX_ACTIVE_LOANS = 3;

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
    @InjectRepository(Book) private readonly books: Repository<Book>,
    @InjectRepository(Member) private readonly members: Repository<Member>,
  ) {}

  async borrow(dto: CreateLoanDto): Promise<Loan> {
    const member = await this.members.findOne({ where: { id: dto.memberId } });
    if (!member) throw new NotFoundException(`Membre ${dto.memberId} introuvable`);
    if (member.status === MemberStatus.SUSPENDED) {
      throw new ForbiddenException('Membre suspendu'); // RM2
    }

    const book = await this.books.findOne({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Livre ${dto.bookId} introuvable`);
    if (book.availableCopies < 1) {
      throw new ConflictException('Aucun exemplaire disponible'); // RM1
    }

    const activeLoans = await this.loans.count({
      where: { member: { id: member.id }, returnedAt: IsNull() },
    });
    if (activeLoans >= MAX_ACTIVE_LOANS) {
      throw new ConflictException('Limite de 3 emprunts en cours atteinte'); // RM3
    }

    const duplicate = await this.loans.findOne({
      where: { member: { id: member.id }, book: { id: book.id }, returnedAt: IsNull() },
    });
    if (duplicate) {
      throw new ConflictException('Ce livre est déjà emprunté par ce membre'); // RM4
    }

    const borrowedAt = new Date();
    const loan = this.loans.create({
      book,
      member,
      borrowedAt,
      dueDate: addDays(borrowedAt, DUE_DAYS),
      penalty: 0,
    });
    return this.loans.save(loan);
  }
}
