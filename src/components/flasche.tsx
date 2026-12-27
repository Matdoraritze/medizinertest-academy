/** Lottes Flasche. Liegt auf dem Wasser oder steht groß im Bild. */
export function Flasche({ w = 70, offen, leer }: { w?: number; offen?: boolean; leer?: boolean }) {
  return <svg class={`fla ${offen ? 'auf' : ''}`} viewBox="0 0 84 200" width={w} height={w * 200 / 84} aria-hidden="true">
    <path class="fla-b" d="M30 36h24v24c0 13 22 20 22 46v72c0 11-6 16-15 16H23c-9 0-15-5-15-16v-72c0-26 22-33 22-46z" />
    {!leer && <g class="fla-r"><path d="M26 96q16-7 32 0v84q-16 7-32 0z" fill="#fbeccb" stroke="#b88a4a" stroke-width="2" stroke-linejoin="round" /><path d="M26 96q16 7 32 0" fill="none" stroke="#b88a4a" stroke-width="2" /><path d="M36 101v81M47 101v81" stroke="#e2c78f" stroke-width="2" /><path d="M24 134q18 8 36 0v9q-18 8-36 0z" fill="#c22a4a" /><circle cx="42" cy="142" r="6.500" fill="#a01c3a" /></g>}
    <path class="fla-g" d="M30 36h24v24c0 13 22 20 22 46v72c0 11-6 16-15 16H23c-9 0-15-5-15-16v-72c0-26 22-33 22-46z" /><path class="fla-l" d="M17 108c0-14 8-20 15-29M17 122v44M66 116v54" /><path class="fla-h" d="M27 30h30v10H27z" />
    <g class="fla-k"><path d="M32 8h20l-2 28H34z" fill="#c98f52" stroke="#7a4e22" stroke-width="2.500" stroke-linejoin="round" /><path d="M38 14v6M46 18v7M41 25v4" stroke="#7a4e22" stroke-width="2" stroke-linecap="round" opacity=".55" /></g></svg>;
}
