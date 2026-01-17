export interface PriceRequest {
  itemId: string;
  duration?: number;
  requestTime?: Date;
  quantity?: number;
}

export interface PriceResponse {
  basePrice: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  pricingRule: string;
}