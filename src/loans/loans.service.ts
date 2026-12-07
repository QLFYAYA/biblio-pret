import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { Book } from '../books/book.entity';
import { Member, MemberStatus } from '../members/member.entity';
import { addDays, DUE_DAYS } from '../common/date.util';
import { CreateLoanDto } from './dto/create-loan.dto';
import { Loan } from './loan.entity';
import { computeLateDays, computePenalty, SUSPENSION_THRESHOLD_DAYS } from './penalty';

const MAX_ACTIVE_LOANS = 3;

@Injectable()
export class LoansService {
  constructor(private readonly dataSource: DataSource) {}

  borrow(dto: CreateLoanDto): Promise<Loan> {
    return this.dataSource.transaction(async (manager) => {
      const member = await manager.findOne(Member, {
        where: { id: dto.memberId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!member) throw new NotFoundException(`Membre ${dto.memberId} introuvable`);
      if (member.status === MemberStatus.SUSPENDED) {
        throw new ForbiddenException('Membre suspendu'); // RM2
      }

      const book = await manager.findOne(Book, {
        where: { id: dto.bookId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!book) throw new NotFoundException(`Livre ${dto.bookId} introuvable`);
      if (book.availableCopies < 1) {
        throw new ConflictException('Aucun exemplaire disponible'); // RM1
      }

      const activeLoans = await manager.count(Loan, {
        where: { member: { id: member.id }, returnedAt: IsNull() },
      });
      if (activeLoans >= MAX_ACTIVE_LOANS) {
        throw new ConflictException('Limite de 3 emprunts en cours atteinte'); // RM3
      }

      const duplicate = await manager.findOne(Loan, {
        where: { member: { id: member.id }, book: { id: book.id }, returnedAt: IsNull() },
      });
      if (duplicate) {
        throw new ConflictException('Ce livre est déjà emprunté par ce membre'); // RM4
      }

      const borrowedAt = new Date();
      book.availableCopies -= 1; // RM6
      await manager.save(book);

      const loan = manager.create(Loan, {
        book,
        member,
        borrowedAt,
        dueDate: addDays(borrowedAt, DUE_DAYS), // RM5
        penalty: 0,
      });
      return manager.save(loan);
    });
  }

  returnLoan(id: number): Promise<Loan> {
    return this.dataSource.transaction(async (manager) => {
      const loan = await manager.findOne(Loan, {
        where: { id },
        relations: { book: true, member: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!loan) throw new NotFoundException(`Emprunt ${id} introuvable`);
      if (loan.returnedAt) throw new ConflictException('Cet emprunt est déjà rendu'); // RM7

      const book = await manager.findOne(Book, {
        where: { id: loan.book.id },
        lock: { mode: 'pessimistic_write' },
      });

      const returnedAt = new Date();
      const lateDays = computeLateDays(loan.dueDate, returnedAt);
      loan.returnedAt = returnedAt;
      loan.penalty = computePenalty(lateDays); // RM8

      book.availableCopies += 1; // RM6
      await manager.save(book);

      if (lateDays > SUSPENSION_THRESHOLD_DAYS) {
        loan.member.status = MemberStatus.SUSPENDED; // RM9
        await manager.save(loan.member);
      }
      return manager.save(loan);
    });
  }
}
