import { OrderDetails } from '@/app/core/types';

export const sweepstakesConfirmation = (orderDetails: OrderDetails): string => {

  const experiencesList = orderDetails.experiences.map(exp => {
    const quantity = exp.quantity || 1;
    const subtotal = exp.price * quantity;
    return `
    <tr>
      <td style="padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: left; vertical-align: top;">
        ${exp.name}<br/>
        <span style="font-size:13px; font-family: 'Nunito Sans', sans-serif;">${exp.description}</span>
      </td>
      <td style="padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: center; vertical-align: top;">${quantity}</td>
      <td style="padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: right; vertical-align: top;">US$${exp.price.toFixed(2)}</td>
      <td style="padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: right; vertical-align: top;">US$${subtotal.toFixed(2)}</td>
    </tr>
  `}).join('');

  return /* html */`
    <html xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>EverSince - Order Confirmation</title>
        <style type="text/css">
          /* Basic styles */
          body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
          table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
          img { -ms-interpolation-mode: bicubic; }
          body { margin: 0; padding: 0; background-color: #f4f4f4; }
          table { border-collapse: collapse !important; }

          /* Nunito Sans (Regular 400) */
          @font-face {
            font-family: 'Nunito Sans';
            font-style: normal;
            font-weight: 400;
            src: local('Nunito Sans Regular'), local('Nunito-Sans-Regular'), url(https://fonts.gstatic.com/s/nunitosans/v6/pe0qMImSLYBIg-F-y4qEQpT_G_g3.woff2) format('woff2');
            unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
          }

          /* Nunito Sans (Bold 700) */
          @font-face {
            font-family: 'Nunito Sans';
            font-style: normal;
            font-weight: 700;
            src: local('Nunito Sans Bold'), local('Nunito-Sans-Bold'), url(https://fonts.gstatic.com/s/nunitosans/v6/pe03MImSLYBIg-F-y4qEQpT_g_N_v0.woff2) format('woff2');
            unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
          }

          .main-container {
            width: 100% !important;
            max-width: 600px !important;
            min-width: 320px !important;
          }

          /* Responsive styles */
          @media only screen and (max-width: 600px) {
            .main-content { width: 100% !important; max-width: none !important; }
            .header, .body, .footer { padding-left: 15px !important; padding-right: 15px !important; }
            .button { padding: 10px 18px !important; }
          }
        </style>
      </head>

      <body style="margin: 0; padding: 0; background-color: #f4f4f4;">
        <center style="width: 100%; background-color: #f4f4f4; table-layout: fixed; padding-top: 50px; padding-bottom: 50px;">
          <div style="width: 600px; max-width: 600px; margin: 0 auto;">
            <table width="600" align="center" border="0" cellpadding="0" cellspacing="0" class="main-content" style="background-color: #ffffff; width: 600px; max-width: 600px; margin: 0 auto; overflow: hidden;">
              <tr>
                <td class="header" style="padding: 10px; text-align: center;">
                  <img src="https://production-eversince-upload.s3.ap-east-1.amazonaws.com/logo_dark_mode_0aa2533fc5.png" alt="EverSince Inc. Logo" width="60" style="display: block; margin: 0 auto; border: 0;">
                </td>
              </tr>

              <tr>
                <td class="content" style="padding: 0px 30px 0px;">
                  <p style="font-size: 14px; font-family: 'Nunito San', Arial, san-serif">Order ID: ${orderDetails.orderId}</p>
                  <h1 style="color: #A09167; font-size: 48px; font-family: 'Nunito Sans', Arial sans-serif; text-align: center; margin-bottom: 20px;">Thank You!</h1>
                  <p style="font-size: 14px; font-family: 'Nunito Sans', Arial, sans-serif;">Hi ${orderDetails.customerName},</p>
                  <p style="font-size: 14px; margin: 0 0 20px; font-family: 'Nunito Sans', sans-serif;">You have successfully entered into the <strong>"${orderDetails.experiences[0].name}"</strong> sweepstakes with the chance to win an amazing experience!</p>
                  
                  <p style="font-size: 14px; margin: 20px 0 20px; font-family: 'Nunito Sans', sans-serif;">Here is your order summary:</p>

                  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                    <thead>
                      <tr>
                        <th style="width: 55%; padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: left; border-bottom: 1px solid #eee;">Experience</th>
                        <th style="width: 10%; padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: center; border-bottom: 1px solid #eee;">Qty</th>
                        <th style="width: 17.5%; padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: right; border-bottom: 1px solid #eee;">Price</th>
                        <th style="width: 17.5%; padding: 8px 5px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: right; border-bottom: 1px solid #eee;">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${experiencesList}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colspan="4" style="padding: 8px 5px 16px; font-size: 14px; font-family: 'Nunito Sans', sans-serif; text-align: right; border-top: 1px solid #eee;"><strong>Total Amount:</strong> US$${orderDetails.amount.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>

                  <p style="font-size: 14px; font-family: 'Nunito Sans', Arial, sans-serif; margin-bottom: 21px;">Thank you for supporting a worthy cause and we wish you the best of luck in the upcoming draw! </p>

                  <p style="font-size: 14px; font-family: 'Nunito Sans', Arial, sans-serif; margin: 0px 0 0;">Sincerely Yours,</p>	
                  <p style="font-size: 14px; font-family: 'Nunito Sans', Arial, sans-serif; margin: 0px 0 0;">EverSince Concierge Team</p>

                </td>
              </tr>
              
              <tr>
                <td align="center" class="footer" style="padding: 20px 30px; text-align: center; font-family: 'Nunito Sans', Arial, sans-serif; font-size: 12px; color: #777777;">
                  <p style="margin: 5px 0 0;">&copy; 2025 EverSince Inc. All Rights Reserved.</p>
                </td>
              </tr>
            </table>
          </div>
        </center>
      </body>
    </html>
  `;
};