import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Member, MemberStatus } from './member.entity';
import { Loan } from '../loans/loan.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member) private readonly members: Repository<Member>,
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
  ) {}

  async create(dto: CreateMemberDto): Promise<Member> {
    await this.assertEmailFree(dto.email);
    const member = this.members.create({ ...dto, status: MemberStatus.ACTIVE });
    return this.members.save(member);
  }

  findAll(): Promise<Member[]> {
    return this.members.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Member> {
    const member = await this.members.findOne({ where: { id } });
    if (!member) throw new NotFoundException(`Membre ${id} introuvable`);
    return member;
  }

  async update(id: number, dto: UpdateMemberDto): Promise<Member> {
    const member = await this.findOne(id);
    if (dto.email !== undefined && dto.email !== member.email) {
      await this.assertEmailFree(dto.email);
    }
    Object.assign(member, dto);
    return this.members.save(member);
  }

  async remove(id: number): Promise<void> {
    const member = await this.findOne(id);
    const activeLoans = await this.loans.count({
      where: { member: { id }, returnedAt: IsNull() },
    });
    if (activeLoans > 0) {
      throw new ConflictException('Suppression impossible : un emprunt est en cours'); // RM10
    }
    await this.members.remove(member);
  }

  private async assertEmailFree(email: string): Promise<void> {
    const existing = await this.members.findOne({ where: { email } });
    if (existing) throw new ConflictException('E-mail déjà utilisé');
  }
}
