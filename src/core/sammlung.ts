/** Welcher Reiter der Sammlung zuletzt offen war */
export type Reiter = 'pokale' | 'vitrine' | 'album' | 'plakate' | 'post';
let offen: Reiter = 'pokale';
export const reiter = () => offen;
export const merke = (r: Reiter) => { offen = r; };
export const merkeAlbum = () => merke('album');
