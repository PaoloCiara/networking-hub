// Renderer entry. React owns the migrated screens; the legacy app.js still
// runs every other screen and feeds shared data into the store (see store.ts).

import { OpportunitiesView } from '@/features/opportunities/OpportunitiesView';
import { renderIsland } from '@/islands';
import '../app.js';

const oppRoot = document.getElementById('opportunities-root');
if (oppRoot) renderIsland(oppRoot, <OpportunitiesView />);
