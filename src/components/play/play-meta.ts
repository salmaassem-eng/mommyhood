import {
  Baby, BookOpen, Blocks, Droplets, Eye, Footprints, Hand, Music, Palette, Pencil, Puzzle, Shapes, Smile, Utensils,
} from "lucide-react";
import type { PlayCategory, PlayIconKey } from "../../data/play";

export type { PlayIconKey };

export const PLAY_ICONS: Record<PlayIconKey, typeof Baby> = {
  baby: Baby, music: Music, smile: Smile, eye: Eye, hand: Hand, blocks: Blocks, palette: Palette,
  pencil: Pencil, book: BookOpen, puzzle: Puzzle, droplets: Droplets, shapes: Shapes,
  footprints: Footprints, utensils: Utensils,
};

export const CATEGORY_ORDER: PlayCategory[] = ["toy", "home", "create", "learn", "move"];

export const CATEGORY_COLOR: Record<PlayCategory, string> = {
  toy: "#E88D67", home: "#7A9E7E", create: "#8FA6D6", learn: "#D4A017", move: "#4FA8BC",
};

export const SCREEN_COLOR = { none: "#D96B6B", avoid: "#E88D67", limited: "#7A9E7E" } as const;