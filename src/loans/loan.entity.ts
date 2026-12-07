import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Book } from '../books/book.entity';
import { Member } from '../members/member.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('loan')
export class Loan {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Book, (book) => book.loans, { nullable: false })
  book: Book;

  @ManyToOne(() => Member, (member) => member.loans, { nullable: false })
  member: Member;

  @Column({ type: 'datetime' })
  borrowedAt: Date;

  @Column({ type: 'datetime' })
  dueDate: Date;

  @Column({ type: 'datetime', nullable: true })
  returnedAt: Date | null;

  @Column({
    type: 'decimal',
    precision: 6,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  penalty: number;
}
