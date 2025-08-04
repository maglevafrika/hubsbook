import type { Room, Equipment } from './types';

export const rooms: Room[] = Array.from({ length: 37 }, (_, i) => ({
  id: `room-${i + 1}`,
  name: `Studio ${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26) > 0 ? Math.floor(i/26) + 1 : ''}`,
  capacity: [1, 2, 4, 8][i % 4],
  features: [['Vocal Booth', 'Mixing Console', '4K Camera'], ['Podcast Setup', 'Green Screen'], ['Live Band Setup', 'Drum Kit'], ['DJ Decks', 'Lighting Rig']][i % 4],
  imageUrl: `https://placehold.co/600x400`,
  dataAiHint: ['recording studio', 'podcast setup', 'live room', 'dj booth'][i % 4],
}));

export const equipment: Equipment[] = [
  { id: 'eq-1', name: 'Shure SM7B Microphone', type: 'audio', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'microphone' },
  { id: 'eq-2', name: 'Fender Stratocaster', type: 'instrument', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'electric guitar' },
  { id: 'eq-3', name: 'Yamaha Grand Piano', type: 'instrument', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'grand piano' },
  { id: 'eq-4', name: 'Sony A7S III Camera', type: 'video', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'camera' },
  { id: 'eq-5', name: 'Neumann U87 Microphone', type: 'audio', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'microphone' },
  { id: 'eq-6', name: 'Gibson Les Paul', type: 'instrument', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'electric guitar' },
  { id: 'eq-7', name: 'Roland TR-808 Drum Machine', type: 'instrument', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'drum machine' },
  { id: 'eq-8', name: 'Blackmagic Pocket Cinema Camera 6K', type: 'video', imageUrl: 'https://placehold.co/100x100', dataAiHint: 'cinema camera' },
];
