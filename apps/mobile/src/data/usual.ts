import { sortBags } from './format';
import { methodById, methods, openBags, type Method } from './sample';

/** The bag Home leads with: the one most worth brewing now. */
export const featuredBag = () => sortBags(openBags)[0];

/**
 * The method a plain tap on the Brew button starts: the featured bag's usual,
 * or the first method when there are no open bags.
 */
export const usualMethod = (): Method => {
  const bag = featuredBag();
  return (bag && methodById(bag.usual)) || methods[0]!;
};
