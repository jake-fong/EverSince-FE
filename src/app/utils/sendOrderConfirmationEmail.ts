import { Resend } from 'resend';
import { OrderDetails } from '@/app/core/types'
import { emailTemplates, LocaleTemplate } from '@/app/templates/emailTemplates';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmation(toEmail: string, orderDetails: OrderDetails, locale: string) {
  try {
    const fromAddress = process.env.RESEND_EMAIL || 'concierge@eversince.club';

    // Safely get the template for the given locale, falling back to 'en' if not found.
    const selectedTemplate = emailTemplates[locale as LocaleTemplate] || emailTemplates.en;
    
    // Choose the correct HTML content using the selected template
    const emailHtml = selectedTemplate.getHtml(orderDetails);

    const { error } = await resend.emails.send({
      from: `EverSince Inc. <${fromAddress}>`,
      to: [toEmail],
      subject: selectedTemplate.subject,
      html: emailHtml, // Pass the generated HTML string here
    });

    if (error) {
      console.error('Error sending order confirmation email:', error);
      throw new Error(`Resend error: ${error.message}`);
    }
  
  } catch (error) {
    console.error(`Failed to send email to ${toEmail}:`, error);
  }
}
