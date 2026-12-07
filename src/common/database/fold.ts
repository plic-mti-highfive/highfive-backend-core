/**
 * Recherche insensible a la casse et aux accents : « evenement » doit trouver
 * « Événement ». Le texte cherche et le texte stocke sont replies de la meme
 * facon, l'un en TypeScript, l'autre en SQL.
 *
 * `translate` plutot que l'extension `unaccent` : le schema n'a pas de
 * migrations, rien ne garantirait la presence de l'extension sur chaque base.
 */
const ACCENTED = 'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝŸàáâãäåçèéêëìíîïñòóôõöùúûüýÿ';
const PLAIN = 'AAAAAACEEEEIIIINOOOOOUUUUYYaaaaaaceeeeiiiinooooouuuuyy';

export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .replaceAll('æ', 'ae');
}

/** `column` est un nom de colonne ecrit dans le code, jamais une saisie. */
export function foldSql(column: string): string {
  return `replace(replace(lower(translate(${column}, '${ACCENTED}', '${PLAIN}')), 'œ', 'oe'), 'æ', 'ae')`;
}
