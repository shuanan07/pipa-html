export interface LanternMessage {
  id: string;
  sender: string;
  content: string;
  tags: string[];
  likes: number;
  createdAt: number;
  x: number; // Percentage width (0 - 100) on the river canvas
  y: number; // Percentage height (0 - 100) on the river canvas
  scale: number; // Floating animation multiplier
  opacity: number;
}

export type SectionId = 'intro' | 'book' | 'scroll' | 'resonance' | 'end';

export interface PoemVerse {
  original: string;
  translation: string;
  adaptation: string;
  annotation?: string;
  image?: string;
}

export interface StoryPage {
  imageUrl: string;
  title: string;
  subtitle: string;
  text: string;
  notes: string;
}
