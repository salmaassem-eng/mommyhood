import {
  Apple, Ban, Beef, Candy, Carrot, Check, Cherry, Cookie, Droplets, Egg, Fish, Info, Milk, Nut, Wheat, X,
} from "lucide-react";
import type { FoodIcon, FoodStatus } from "../../data/foods";

export const ICONS: Record<FoodIcon, typeof Apple> = {
  apple: Apple, carrot: Carrot, beef: Beef, milk: Milk, wheat: Wheat, fish: Fish,
  egg: Egg, nut: Nut, cookie: Cookie, cherry: Cherry, droplets: Droplets, candy: Candy, ban: Ban,
};

export const STATUS: Record<FoodStatus, { color: string; Icon: typeof Check; order: number }> = {
  allowed: { color: "#7A9E7E", Icon: Check, order: 0 },
  caution: { color: "#E88D67", Icon: Info, order: 1 },
  avoid: { color: "#D96B6B", Icon: X, order: 2 },
};