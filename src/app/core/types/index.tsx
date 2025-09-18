import { BlocksContent } from '@strapi/blocks-react-renderer';

export interface User {
  id: number;
  username: string;
  email: string;
  documentId?: string;
  firstName?: string | null;
  lastName?: string | null;
  provider?: string;
  confirmed?: boolean;
  blocked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  id: string;
  experienceId?: number;
  experienceDocumentId?: string;
  name: string;
  description: string;
  price: number;
  priceId: string;
  type: 'Fixed Price' | 'Sweepstakes';
  entries?: number;
  quantity?: number;
}
export interface AppliedPromo {
  code: string;
  type: 'Fixed Price' | 'Sweepstakes';
  value: number;
  applicableItemIds: string[];
}

export interface OrderDetails {
  orderId: string;
  transactionId: string;
  customerName: string;
  customerEmail: string;
  users_permissions_user: number;
  paymentMethod: string;
  amount: number;
  experiences: CartItem[];
}

export interface Experience {
  id: number;
  documentId: string;
  title?: string;
  slug?: string;
  experienceImage?: {
    url: string;
    alternativeText: string;
  }[];
  luminary?: {
    luminaryName: string;
    luminaryDescription: BlocksContent;
    luminaryProfilePic: {
      url: string
      alternativeText: string;
    }
  } | null;
  charity?: {
    charityName: string;
    charityDescription: BlocksContent;
    charityProfilePic: {
      url: string;
      alternativeText: string;
    }
  } | null;
  createdAt: string;
  metaTitle?: string;
  metaDescription?: string;
  type?: string;
  experienceDescription?: BlocksContent;
  experienceDetails?: BlocksContent;
  finePrint?: BlocksContent;
  termsAndConditions?: BlocksContent;
  experienceVideo?: string;
  sweepstakesPricing?: {
    startDate: string;
    endDate: Date;
    priceOption1: number;
    priceOption2: number;
    priceOption3: number;
    priceOption4: number;
    priceDescription1: string;
    priceDescription2: string;
    priceDescription3: string;
    priceDescription4: string;
    priceEntry1: number;
    priceEntry2: number;
    priceEntry3: number;
    priceEntry4: number;
  };
  fixedPricing?: {
    price: number;
    quantity: number;
  };
  landingHero?: {
    id: number;
    landingHeroTitle: string;
    landingHeroText: string;
    landingHeroImage: {
      url: string;
      alternativeText?: string;
    };
  };
  landingPage?: {
    id: number;
    landingImage: {
      url: string;
      alternativeText?: string;
    };
    landingInfoTitle: string;
    landingInfoText: BlocksContent;
  }[];
  winner?: {
    users_permissions_users: {
      username: string;
    }
    winnerImages: {
      url: string;
    }
  }
}