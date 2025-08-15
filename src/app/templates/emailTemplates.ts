import { OrderDetails } from '@/app/core/types';
import { sweepstakesConfirmation } from './sweepstakesConfirmation';
import { fixedPriceConfirmation } from './fixedPriceConfirmation';
import { sweepstakesConfirmationZh } from './sweepstakesConfirmation.zh-Hant';
import { fixedPriceConfirmationZh } from './fixedPriceConfirmation.zh-Hant';

export const emailTemplates = {
  en: {
    subject: 'Your Order Confirmation',
    getHtml: (orderDetails: OrderDetails) => {
      const isSweepstakesOrder = orderDetails.experiences.some(item => item.type === 'Sweepstakes');
      return isSweepstakesOrder ? sweepstakesConfirmation(orderDetails) : fixedPriceConfirmation(orderDetails);
    },
  },
  'zh-Hant': {
    subject: '您的訂單確認',
    getHtml: (orderDetails: OrderDetails) => {
      const isSweepstakesOrder = orderDetails.experiences.some(item => item.type === 'Sweepstakes');
      return isSweepstakesOrder ? sweepstakesConfirmationZh(orderDetails) : fixedPriceConfirmationZh(orderDetails);
    },
  },
};

export type LocaleTemplate = keyof typeof emailTemplates;
