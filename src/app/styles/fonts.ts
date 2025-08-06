import localFont from 'next/font/local';

// Defines your default heading font
export const montserrat = localFont({
  src: [
    {
      path: '../fonts/Montserrat-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
    {
      path: '../fonts/Montserrat-Italic-VariableFont.ttf',
      style: 'italic', // This file is for the italic font style
    },
  ],
  display: 'swap',
  variable: '--font-montserrat'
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

export const lora = localFont({
  src: [
    {
      path: '../fonts/Lora-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
    {
      path: '../fonts/Lora-Italic-VariableFont.ttf',
      style: 'italic', // This file is for the italic font style
    },
  ],
  display: 'swap',
  variable: '--font-lora'
});

export const playfair_display = localFont({
  src: [
    {
      path: '../fonts/PlayfairDisplay-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
    {
      path: '../fonts/PlayfairDisplay-Italic-VariableFont.ttf',
      style: 'italic', // This file is for the italic font style
    },
  ],
  display: 'swap',
  variable: '--font-playfair-display'
});

export const oswald = localFont({
  src: [
    {
      path: '../fonts/Oswald-VariableFont.ttf',
      style: 'normal', // This file is for the normal font style
    },
  ],
  display: 'swap',
  variable: '--font-oswald'
});