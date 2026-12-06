// The inventory strip: the two objects the player carries, and which one is
// in hand. The strip is always visible; clicking a slot selects that object,
// clicking it again puts it away. Nothing here draws: render.js draws the
// strip from this state.
export const ITEM_CUP = 'cup';
export const ITEM_KEY = 'key';

export function createInventory() {
  const items = [
    { id: ITEM_CUP, name: 'Cangkir Kopi', full: false, served: false },
    { id: ITEM_KEY, name: 'Kunci Kuningan', used: false },
  ];
  let selected = null;

  function item(id) {
    return items.find((entry) => entry.id === id) ?? null;
  }

  return {
    items,
    get selected() {
      return selected;
    },
    item,
    // Toggle selection of an inventory slot; returns the newly selected id.
    select(id) {
      selected = selected === id ? null : id;
      return selected;
    },
    clearSelection() {
      selected = null;
    },
    // The cup's state, for the world and the renderer: empty, full or served.
    cupState() {
      const cup = item(ITEM_CUP);
      if (cup.served) return 'served';
      return cup.full ? 'full' : 'empty';
    },
    fillCup() {
      item(ITEM_CUP).full = true;
    },
    serveCup() {
      const cup = item(ITEM_CUP);
      cup.full = false;
      cup.served = true;
    },
    useKey() {
      item(ITEM_KEY).used = true;
    },
  };
}
