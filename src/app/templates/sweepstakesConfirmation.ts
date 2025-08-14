import { OrderDetails } from '@/app/core/types';

export const sweepstakesConfirmation = (orderDetails: OrderDetails): string => {
  const experiencesHtml = JSON.stringify(orderDetails.experiences, null, 2);

  return /* html */`
    <html>
      <head>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; 
            line-height: 1.6; 
            color: #333;
            background-color: #f8f8f8; /* Light neutral background similar to your site */
            margin: 0;
            padding: 0;
          }
          .main-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          }
          .header {
            background-color: #1a1a1a; /* Dark background from your buttons */
            padding: 20px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #fff;
            font-size: 24px;
          }
          .content {
            padding: 30px;
          }
          h1 { 
            color: #A09167; /* Your brand color */
            font-size: 28px;
            margin-top: 0;
          }
          h2 { 
            border-bottom: 1px solid #eee; 
            padding-bottom: 10px; 
            margin-top: 20px;
            color: #333;
            font-size: 20px;
          }
          ul {
            list-style: none;
            padding: 0;
          }
          li {
            margin-bottom: 8px;
          }
          pre { 
            background-color: #f4f4f4; 
            padding: 15px; 
            border-radius: 5px; 
            overflow-x: auto; 
            font-size: 14px;
          }
          .footer {
            text-align: center;
            padding: 20px;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #eee;
          }
        </style>
      </head>
      
      <body>
        <div class="main-container">
          <div class="header">
            <h1>EverSince Inc.</h1>
          </div>
          <div class="content">
            <h1>Thank you for your order, ${orderDetails.customerName}!</h1>
            <p>Your order with ID <strong>${orderDetails.orderId}</strong> has been successfully placed.</p>

            <h2>Order Summary</h2>
            <ul>
              <li><strong>Payment Method:</strong> ${orderDetails.paymentMethod}</li>
              <li><strong>Total Amount:</strong> US$${orderDetails.amount.toFixed(2)}</li>
            </ul>

            <p>You can find more details about your purchased experiences below:</p>
            <pre>${experiencesHtml}</pre>
          </div>
          <div class="footer">
            <p>Thank you for supporting our mission.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};