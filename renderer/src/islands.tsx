// React "islands" that the legacy app.js mounts inside screens it still owns
// (Dashboard top matches, Company detail roles). Each container element gets
// one persistent React root, re-rendered with fresh props on every call.

import { StrictMode, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { OppList } from '@/features/opportunities/OppList';
import type { Opportunity } from '@/types';

const roots = new WeakMap<Element, Root>();

export function renderIsland(el: Element, node: ReactNode) {
  let root = roots.get(el);
  if (!root) {
    el.replaceChildren(); // drop any legacy markup before React takes over
    root = createRoot(el);
    roots.set(el, root);
  }
  root.render(<StrictMode>{node}</StrictMode>);
}

export function renderOppList(el: Element, items: Opportunity[], empty?: string) {
  renderIsland(el, <OppList items={items} empty={empty} />);
}
