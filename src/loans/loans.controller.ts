import { Body, Controller, Post } from '@nestjs/common';
import { CreateLoanDto } from './dto/create-loan.dto';
import { LoansService } from './loans.service';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Post()
  borrow(@Body() dto: CreateLoanDto) {
    return this.loansService.borrow(dto);
  }
}
