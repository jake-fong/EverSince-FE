import localFont from 'next/font/local';

// Defines your default sans-serif font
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