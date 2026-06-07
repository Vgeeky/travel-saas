import {
  Controller, Post, Body, Param, Headers, RawBodyRequest,
  Req, UseGuards
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantId } from '../common/decorators/tenant.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create-intent/:bookingId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createIntent(
    @Param('bookingId') bookingId: string,
    @TenantId() tenantId: string,
  ) {
    return this.paymentsService.createPaymentIntent(bookingId, tenantId);
  }

  @Post('webhook')
  async webhook(
    @Req() req: RawBodyRequest<any>,
    @Headers('stripe-signature') signature: string,
  ) {
    return this.paymentsService.handleWebhook(req.rawBody, signature);
  }

  @Post('manual/:bookingId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async manualPayment(
    @Param('bookingId') bookingId: string,
    @Body() body: { reference: string; method: string },
    @TenantId() tenantId: string,
  ) {
    return this.paymentsService.confirmManualPayment(
      bookingId,
      tenantId,
      body.reference,
      body.method,
    );
  }
}
