import { CategoryInfo } from "@/types";
import categoriesJson from "@/data/categories.json";

export const CATEGORIES: CategoryInfo[] = categoriesJson as CategoryInfo[];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.slug, c]));
