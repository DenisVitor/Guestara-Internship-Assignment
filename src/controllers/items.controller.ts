import type { Request, Response } from "express";
import { PricingService } from "../services/pricing.service.js";
import { ItemsService } from "../services/items.service.js";


export class ItemsController {
  static async getItemPrice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { duration, requestTime, quantity } = req.query as any;

      const price = await PricingService.calculatePrice({
        itemId: id!,
        duration: Number(duration) || 1,
        requestTime: requestTime ? new Date(requestTime) : new Date(),
        quantity: Number(quantity) || 1
      });

      res.json({ success: true, data: price });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async listItems(req: Request, res: Response) {
    try {
      const params = req.query as any;
      const result = await ItemsService.listItems(params);
      res.json({ success: true, data: result.items, pagination: result.pagination });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getItem(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const item = await ItemsService.getItem(id!);
      res.json({ success: true, data: item });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  }
}
