import type { Item } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import type { PriceRequest, PriceResponse } from '../interfaces/interface.js';




export class PricingService {
  static async calculatePrice(req: PriceRequest): Promise<PriceResponse> {
    const item = await prisma.item.findUnique({
      where: { id: req.itemId },
      include: {
        category: true,
        subcategory: true
      }
    });

    if (!item) throw new Error('Item not found');
    if (!item.isActive) throw new Error('Item inactive');
    
    if (item.category && !item.category.isActive) throw new Error('Category inactive');
    if (item.subcategory && !item.subcategory.isActive) throw new Error('Subcategory inactive');

    const taxRate = this.getEffectiveTax(item);
    const basePrice = this.getBasePrice(item, req);
    
    return {
      basePrice,
      taxRate,
      taxAmount: basePrice * (taxRate / 100),
      grandTotal: basePrice * (1 + taxRate / 100),
      pricingRule: item.pricingType,
    };
  }

  private static getEffectiveTax(item: Item & {
    category?: any;
    subcategory?: any;
  }): number {
    if (item.taxApplicable && item.taxPercentage !== null) {
      return item.taxPercentage;
    }
    if (item.subcategory?.taxApplicable && item.subcategory.taxPercentage !== null) {
      return item.subcategory.taxPercentage;
    }
    if (item.category?.taxApplicable && item.category.taxPercentage !== null) {
      return item.category.taxPercentage;
    }
    return 0;
  }

  private static getBasePrice(item: Item, req: PriceRequest): number {
    const config = item.pricingConfig as any;

    switch (item.pricingType) {
      case 'STATIC':
        return (config.price || 0) * (req.quantity || 1);
      case 'TIERED':
        const duration = req.duration || 1;
        const tier = (config.tiers || []).find((t: any) => duration <= t.maxDuration);
        if (!tier) throw new Error('Duration exceeds tiers');
        return tier.price;
      case 'COMPLIMENTARY':
        return 0;
      case 'DISCOUNTED':
        const base = config.basePrice || 0;
        if (config.discountType === 'flat') {
          return Math.max(0, base - (config.discountAmount || 0));
        }
        return Math.max(0, base * (1 - (config.discountPercentage || 0) / 100));
      case 'DYNAMIC':
        const now = req.requestTime || new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const rule = (config.rules || []).find((r: any) => {
          const [startH, startM] = r.timeWindow.start.split(':').map(Number);
          const [endH, endM] = r.timeWindow.end.split(':').map(Number);
          const startTime = new Date(today.getTime() + startH * 3600000 + startM * 60000);
          const endTime = new Date(today.getTime() + endH * 3600000 + endM * 60000);
          return now >= startTime && now <= endTime;
        });
        if (!rule) throw new Error('Unavailable at this time');
        return rule.price || 0;
      default:
        throw new Error(`Invalid pricing type: ${item.pricingType}`);
    }
  }
}
