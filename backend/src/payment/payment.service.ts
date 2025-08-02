import { Injectable } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_...', { 
      apiVersion: '2022-11-15' 
    });
  }

  async addFunds(userId: string, amount: number, paymentMethodId: string) {
    try {
      // Create payment intent with Stripe
      const intent = await this.stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency: 'usd',
        payment_method: paymentMethodId,
        confirm: true,
        return_url: 'http://localhost:3000/api/v1/payments/confirm',
        metadata: {
          userId: userId,
          type: 'omny_wallet_topup'
        }
      });

      // Update user balance on successful payment
      if (intent.status === 'succeeded') {
        const user = await this.prisma.user.update({
          where: { id: userId },
          data: { 
            // Note: We'll need to add balance field to User model
            updatedAt: new Date()
          },
        });

        // Log successful payment (simplified for demo)
        console.log(`Payment successful: ${intent.id} for user ${userId}, amount: $${amount}`);

        return { 
          success: true, 
          transactionId: intent.id,
          amount: amount,
          status: 'succeeded'
        };
      }

      throw new Error(`Payment failed with status: ${intent.status}`);
    } catch (error) {
      console.error('Payment processing error:', error);
      throw new Error('Payment failed');
    }
  }

  async getBalance(userId: string) {
    // For now, return mock balance - in production this would integrate with OMNY API
    // or track balance in our database
    return {
      balance: 25.50, // Mock OMNY wallet balance
      currency: 'USD',
      lastUpdated: new Date()
    };
  }

  async calculateFare(tripDetails: any) {
    // MTA fare calculation based on current rates (2024)
    const fares = {
      subway: 2.90,
      bus: 2.90,
      express_bus: 6.75,
      lirr: 7.50, // Base fare, varies by zone
      metro_north: 8.25, // Base fare, varies by zone
      airtrain: 8.25,
      ferry: 4.00
    };

    const mode = tripDetails.mode?.toLowerCase() || 'subway';
    const baseFare = fares[mode] || fares.subway;

    // Apply discounts for transfers, weekly/monthly passes, etc.
    let finalFare = baseFare;
    
    if (tripDetails.hasTransfer && mode !== 'express_bus') {
      // Free transfer within 2 hours for subway/bus
      finalFare = baseFare; // No additional charge for transfer
    }

    if (tripDetails.isAccessible && tripDetails.requiresAccessibleVehicle) {
      // No additional charge for accessible services
      finalFare = baseFare;
    }

    return {
      baseFare: baseFare,
      finalFare: finalFare,
      currency: 'USD',
      breakdown: {
        mode: mode,
        hasTransfer: tripDetails.hasTransfer || false,
        isAccessible: tripDetails.isAccessible || false
      }
    };
  }

  async processPayment(userId: string, amount: number, tripId?: string) {
    // Process payment for a trip using stored payment method or OMNY wallet
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { paymentMethods: true }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // For demo purposes, simulate successful payment
      const paymentResult = {
        success: true,
        transactionId: `txn_${Date.now()}`,
        amount: amount,
        timestamp: new Date(),
        paymentMethod: 'OMNY_WALLET'
      };

      return paymentResult;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw new Error('Payment processing failed');
    }
  }

  async getTransactionHistory(userId: string) {
    // Get user's payment transaction history
    const transactions = await this.prisma.paymentMethod.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' },
      take: 50 // Last 50 transactions
    });

    return transactions.map(transaction => ({
      id: transaction.id,
      amount: 2.90, // Mock amount - in production this would be stored
      type: 'TRIP_PAYMENT',
      status: 'COMPLETED',
      timestamp: transaction.createdAt,
      description: 'MTA Trip Payment'
    }));
  }
}
