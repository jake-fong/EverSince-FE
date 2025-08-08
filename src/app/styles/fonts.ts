import localFont from 'next/font/local';

// Defines your default heading font
export const roboto = localFont({
  src: [
    {
      path: '../fonts/Roboto-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
    {
      path: '../fonts/Roboto-Italic-VariableFont.ttf',
      style: 'italic', // This file is for the italic font style
    },
  ],
  display: 'swap',
  variable: '--font-roboto'
});

// Defines your default body font
export const nunito_sans = localFont({
  src: [
    {
      path: '../fonts/NunitoSans-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
    {
      path: '../fonts/NunitoSans-Italic-VariableFont.ttf', // Path to your italic file
      style: 'italic', // This file is for the italic font style
    },
  ],
  display: 'swap',
  variable: '--font-nunito-sans'
});