import { Resend } from 'resend';
import { OrderDetails } from '@/app/core/types'
import { sweepstakesConfirmation } from '@/app/templates/sweepstakesConfirmation';
import { fixedPriceConfirmation } from '@/app/templates/fixedPriceConfirmation';

// Make sure your RESEND_API_KEY is in your .env file
const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmation(toEmail: string, orderDetails: OrderDetails) {
  try {
    const fromAddress = process.env.RESEND_EMAIL || 'onboarding@yourdomain.com';

    // Check if any of the experiences are of type 'Sweepstakes'
    const isSweepstakesOrder = orderDetails.experiences.some(
      (item) => item.type === 'Sweepstakes'
    );
    
    // Choose the correct template based on the condition
    const emailHtml = isSweepstakesOrder
      ? sweepstakesConfirmation(orderDetails)
      : fixedPriceConfirmation(orderDetails);

    const { data, error } = await resend.emails.send({
      from: `EverSince Inc. <${fromAddress}>`,
      to: [toEmail],
      subject: 'Your Order Confirmation',
      html: emailHtml, // Pass the generated HTML string here
    });

    if (error) {
      console.error('Error sending order confirmation email:', error);
      throw new Error(`Resend error: ${error.message}`);
    }
    
    console.log('Order confirmation email sent successfully:', data);
  } catch (error) {
    console.error(`Failed to send email to ${toEmail}:`, error);
  }
}