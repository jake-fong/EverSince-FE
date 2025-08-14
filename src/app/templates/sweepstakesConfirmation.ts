import { OrderDetails } from '@/app/core/types';

export const sweepstakesConfirmation = (orderDetails: OrderDetails): string => {
  const experiencesHtml = JSON.stringify(orderDetails.experiences, null, 2);

  return `
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; }
          h1 { color: #A09167; }
          h2 { border-bottom: 1px solid #eee; padding-bottom: 10px; }
          pre { background-color: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Thank you for your order, ${orderDetails.customerName}!</h1>
          <p>Your order with ID <strong>${orderDetails.transactionId}</strong> has been successfully placed.</p>

          <h2>Order Summary</h2>
          <ul>
            <li><strong>Payment Method:</strong> ${orderDetails.paymentMethod}</li>
            <li><strong>Total Amount:</strong> US$${orderDetails.amount.toFixed(2)}</li>
          </ul>

          <p>You can find more details about your purchased experiences below:</p>
          <pre>${experiencesHtml}</pre>
        </div>
      </body>
    </html>
  `;
};