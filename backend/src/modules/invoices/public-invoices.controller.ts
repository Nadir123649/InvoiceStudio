import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { trackByIpAndPublicToken } from '../../common/throttler/throttle-trackers';
import { Public } from '../../common/decorators/public.decorator';
import { InvoicesService } from './invoices.service';

@ApiTags('Public Invoices')
@Controller('public/invoices')
export class PublicInvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Public()
  @Get(':token')
  @Throttle({ default: { limit: 30, ttl: 60_000, getTracker: trackByIpAndPublicToken } })
  findByPublicToken(@Param('token') token: string) {
    return this.invoices.findPublicByToken(token);
  }
}
