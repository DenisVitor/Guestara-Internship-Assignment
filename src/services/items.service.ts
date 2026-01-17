import { prisma } from "../../lib/prisma.js";

export class ItemsService {
  static async listItems(params: any) {
    const {
      page = 1,
      limit = 20,
      search,
      sortBy = "name",
      category,
      active,
    } = params;

    const where: any = {
      isActive: active === true ? true : undefined,
      name: search ? { contains: search, mode: "insensitive" } : undefined,
    };

    if (category) {
      where.OR = [
        { category: { name: { contains: category, mode: "insensitive" } } },
        { subcategory: { name: { contains: category, mode: "insensitive" } } },
      ];
    }

    if (active !== false) {
      where.AND = [
        {
          OR: [
            { category: { isActive: true } },
            { subcategory: { isActive: true } },
            { categoryId: null, subcategoryId: null },
          ],
        },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.item.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: "asc" },
        include: { category: true, subcategory: true },
      }),
      prisma.item.count({ where }),
    ]);

    return {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  static async getItem(id: string) {
    const item = await prisma.item.findUnique({
      where: { id },
      include: { category: true, subcategory: true },
    });
    if (!item) throw new Error("Item not found");
    return item;
  }

  static async createItem(data: any) {
    if (
      (data.categoryId && data.subcategoryId) ||
      (!data.categoryId && !data.subcategoryId)
    ) {
      throw new Error(
        "Exactly one parent required: categoryId OR subcategoryId"
      );
    }
    return prisma.item.create({
      data,
      include: { category: true, subcategory: true },
    });
  }
}
