/** The line that opens the family block in a README. */
export const FAMILY_BLOCK_START: string;
/** The line that closes the family block in a README. */
export const FAMILY_BLOCK_END: string;
/**
 * The block for the package `id`: markers included, no trailing newline.
 * @param id The package's id, such as `"hata"`; it must be in the family list.
 * @returns The block's text.
 */
export function familyReadmeBlock(id: string): string;
/**
 * The README with an updated family block. In a two-language README, the heading above it is also written in both languages.
 * @param readme The README's text.
 * @param id The package's id.
 * @returns The new README text, or `null` when it has no markers.
 */
export function withFamilyBlock(readme: string, id: string): string | null;
/**
 * The README's current family block, including markers.
 * @param readme The README's text.
 * @returns The block, or `null` when there is none.
 */
export function familyBlockOf(readme: string): string | null;
