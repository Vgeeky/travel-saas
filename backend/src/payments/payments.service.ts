import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private config: ConfigService,
    private bookingsService: BookingsService,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2022-11-15',
    });
  }

  async createPaymentIntent(bookingId: string, tenantId: string) {
    const booking = await this.bookingsService.findOne(bookingId, tenantId);

    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(booking.total * 100), // cents
      currency: booking.currency.toLowerCase(),
      metadata: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        tenantId,
      },
    });

    return {
      clientSecret: intent.client_secret,
      amount: booking.total,
      currency: booking.currency,
    };
  }

  async handleWebhook(payload: Buffer, signature: string) {
    const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err) {
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const { bookingId, tenantId } = intent.metadata;
        await this.bookingsService.markPaid(
          bookingId,
          tenantId,
          intent.id,
          'stripe',
        );
        break;
      }
      case 'payment_intent.payment_failed': {
        // Handle failed payment
        break;
      }
    }

    return { received: true };
  }

  // Manual payment (bank transfer, etc.)
  async confirmManualPayment(
    bookingId: string,
    tenantId: string,
    reference: string,
    method: string,
  ) {
    return this.bookingsService.markPaid(bookingId, tenantId, reference, method);
  }
}
