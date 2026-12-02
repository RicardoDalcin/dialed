// Sample history of finished bags until there's a real store. Deliberately
// awkward: an 80-character name, a bag that ran out unbrewed, a roaster with one bag.
import type { BoldTone, TextureId } from '@dialed/native-ui';

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

export type FinishedBag = {
  id: string;
  roaster: string;
  name: string;
  origin: string;
  roasted: Date;
  finished: Date;
  brews: number;
  /** Average rating, if it was ever rated. */
  average?: number;
  tone: BoldTone;
  texture: TextureId;
};

export const finishedBags: FinishedBag[] = [
  {
    id: 'esmeralda',
    roaster: 'Onyx Coffee Lab',
    name: 'Hacienda La Esmeralda Geisha, Jaramillo Mario San José Lot, Washed, Competition Reserve',
    origin: 'Boquete, Panama',
    roasted: daysAgo(70),
    finished: daysAgo(38),
    brews: 9,
    average: 4.4,
    tone: 'blue',
    texture: 'm-bag-1',
  },
  {
    id: 'daterra',
    roaster: 'Friedhats',
    name: 'Daterra Sweet Collection',
    origin: 'Cerrado, Brazil',
    roasted: daysAgo(60),
    finished: daysAgo(33),
    brews: 14,
    average: 3.8,
    tone: 'green',
    texture: 'm-bag-0',
  },
  {
    id: 'kiambu',
    roaster: 'Square Mile',
    name: 'Kenya Kiambu AA',
    origin: 'Kiambu, Kenya',
    roasted: daysAgo(55),
    finished: daysAgo(29),
    brews: 11,
    average: 4.1,
    tone: 'orange',
    texture: 'm-bag-2',
  },
  {
    id: 'decaf',
    roaster: 'Tim Wendelboe',
    name: 'Decaf, sugarcane process',
    origin: 'Huila, Colombia',
    roasted: daysAgo(80),
    finished: daysAgo(45),
    brews: 0,
    tone: 'green',
    texture: 'm-bag-0',
  },
  {
    id: 'gesha-village',
    roaster: 'Friedhats',
    name: 'Gesha Village Oma',
    origin: 'Bench Maji, Ethiopia',
    roasted: daysAgo(95),
    finished: daysAgo(62),
    brews: 7,
    average: 4.6,
    tone: 'blue',
    texture: 'm-bag-1',
  },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (d: Date) => `${d.getDate()} ${months[d.getMonth()]}`;
