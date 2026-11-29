export enum PaymentMethod {
  CASH = 'CASH',
  DEBIT_CARD = 'DEBIT_CARD',
  CREDIT_CARD = 'CREDIT_CARD',
  PIX = 'PIX',
}

export interface PaymentOption {
  value: PaymentMethod;
  label: string;
  icon: string;
}

export const PAYMENT_METHOD_OPTIONS: PaymentOption[] = [
  { value: PaymentMethod.CASH, label: 'Dinheiro', icon: 'fa-solid fa-money-bill-wave' },
  { value: PaymentMethod.DEBIT_CARD, label: 'Cartão de débito', icon: 'fa-regular fa-credit-card' },
  { value: PaymentMethod.CREDIT_CARD, label: 'Cartão de crédito', icon: 'fa-solid fa-credit-card' },
  { value: PaymentMethod.PIX, label: 'PIX', icon: 'fa-solid fa-qrcode' },
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Dinheiro',
  [PaymentMethod.DEBIT_CARD]: 'Cartão de débito',
  [PaymentMethod.CREDIT_CARD]: 'Cartão de crédito',
  [PaymentMethod.PIX]: 'PIX',
};