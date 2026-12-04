// PROTO — slots that the edit-bag and repurchase prototypes fill on finish-bag's copy of the
// bag page, so all of them run on one page together. Empty, the page is unchanged. Delete with src/proto.
import { createContext, useContext, type ReactNode } from 'react';

import type { Bag } from '@/data/sample';

export type BagPageSlots = {
  /** Replaces the Share button at the top right of the hero. */
  actions?: (bag: Bag) => ReactNode;
  /** Under the tags, before anything the finishing version puts there. */
  lead?: (bag: Bag) => ReactNode;
  /** After the last card. */
  after?: (bag: Bag) => ReactNode;
};

export const BagPageSlotsContext = createContext<BagPageSlots>({});

export const useBagPageSlots = () => useContext(BagPageSlotsContext);
