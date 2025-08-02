import { Controller, Post, Get, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('payments')
@UseGuards(AuthGuard('jwt')) // Secure all payment endpoints with JWT
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('add-funds')
  @HttpCode(HttpStatus.OK)
  async addFunds(
    @Req() req: any, 
    @Body() body: { amount: number; paymentMethodId: string }
  ) {
    const { amount, paymentMethodId } = body;
    
    if (!amount || amount <= 0) {
      throw new Error('Invalid amount');
    }
    
    if (!paymentMethodId) {
      throw new Error('Payment method required');
    }

    return this.paymentService.addFunds(req.user.userId, amount, paymentMethodId);
  }

  @Get('balance')
  async getBalance(@Req() req: any) {
    return this.paymentService.getBalance(req.user.userId);
  }

  @Post('fare')
  @HttpCode(HttpStatus.OK)
  async calculateFare(@Body() body: { tripDetails: any }) {
    const { tripDetails } = body;
    
    if (!tripDetails) {
      throw new Error('Trip details required');
    }

    return this.paymentService.calculateFare(tripDetails);
  }

  @Post('process-payment')
  @HttpCode(HttpStatus.OK)
  async processPayment(
    @Req() req: any,
    @Body() body: { amount: number; tripId?: string }
  ) {
    const { amount, tripId } = body;
    
    if (!amount || amount <= 0) {
      throw new Error('Invalid payment amount');
    }

    return this.paymentService.processPayment(req.user.userId, amount, tripId);
  }

  @Get('transactions')
  async getTransactionHistory(@Req() req: any) {
    return this.paymentService.getTransactionHistory(req.user.userId);
  }

  @Post('confirm')
  @HttpCode(HttpStatus.OK)
  async confirmPayment(@Body() body: { paymentIntentId: string }) {
    // Handle Stripe webhook or payment confirmation
    return { 
      success: true, 
      message: 'Payment confirmation received',
      paymentIntentId: body.paymentIntentId 
    };
  }
}
