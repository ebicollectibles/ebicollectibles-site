// A marketplace line item's name without its trailing note in brackets,
// e.g. "... Bundle of 2 (preorder, ships by 31 Jan 2027)" and
// "... Bundle of 2 (preorder, ships by 1 Dec 2026)" are the same item.
// Used to carry a photo over to a line Square sends without a catalog id.
export function marketplaceItemBaseName(name: string): string {
  return name
    .replace(/\s*\([^()]*\)\s*$/, '')
    .trim()
    .toLowerCase()
}
