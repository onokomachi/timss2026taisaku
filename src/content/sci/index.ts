/** 理科の問題・知るカード・見本（生物＋物理・地学を合わせる） */
import type { Item, KnowCard, WorkedExample } from '../types';
import { BIO_ITEMS, BIO_CARDS, BIO_EXAMPLES } from './bio';
import { PE_ITEMS, PE_CARDS, PE_EXAMPLES } from './physEarth';

export const SCI_ITEMS: Item[] = [...BIO_ITEMS, ...PE_ITEMS];
export const SCI_CARDS: KnowCard[] = [...BIO_CARDS, ...PE_CARDS];
export const SCI_EXAMPLES: WorkedExample[] = [...BIO_EXAMPLES, ...PE_EXAMPLES];
