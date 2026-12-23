// The worksheet title follows the collection the text came from, until the learner types another one.

/** Title after a collection goes into the editor. `added` means it went below text that was already there. */
export function titleForCollection(current: string, collection: string, added: boolean): string {
  return added && current.trim() ? current : collection;
}

/** Title after other text (a library set, a sample, a file) replaces the editor text: a collection's name no longer fits, a typed title stays. */
export function titleForOtherText(current: string, collections: string[]): string {
  return collections.includes(current) ? '' : current;
}
