import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('book')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  title: string;

  @Column({ length: 100 })
  author: string;

  @Column({ length: 13, unique: true })
  isbn: string;

  @Column({ type: 'int' })
  totalCopies: number;

  @Column({ type: 'int' })
  availableCopies: number;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans: Loan[];
}
