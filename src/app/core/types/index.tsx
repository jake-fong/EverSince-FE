// src/app/core/types/index.ts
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
  type: 'Fixed Price' | 'Sweepstakes';
  entries?: number;
}

export interface AppliedPromo {
  code: string;
  type: 'Fixed Price' | 'Sweepstakes';
  value: number;
  applicableItemIds: string[];
}