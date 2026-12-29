const paths={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 1 1 5 1.7L12 13v1m0 3v.1"/>',
 settings:'<path d="m10 2 4 0 .8 2.6 2 .9 2.5-1.1 2.1 3.5-2 2v4.2l2 2-2.1 3.5-2.5-1.1-2 .9L14 22h-4l-.8-2.6-2-.9-2.5 1.1L2.6 16l2-2v-4l-2-2 2.1-3.6 2.5 1.1 2-.9Z"/><circle cx="12" cy="12" r="3.2"/>',
 sound:'<path d="M3 9v6h4l6 5V4L7 9H3m13 0q3 3 0 6m3-9q5 6 0 12"/>',
 mute:'<path d="M3 9v6h4l6 5V4L7 9H3m13 0 6 6m0-6-6 6"/>',
 next:'<path d="m8 4 8 8-8 8"/>',back:'<path d="M16 4 8 12l8 8"/>',close:'<path d="M5 5 19 19M5 19 19 5"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 play:'<path fill="currentColor" d="M6 3v18l14-9Z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 flag:'<path d="M5 22V3m0 1q4-2 7 0t7 0v10q-4 2-7 0t-7 0"/>',
 forge:'<path d="M3 7h12V4h6v6h-3q-6 5-1 8l2 2H6l2-3q3-5-1-5Q3 12 1 7zM4 7h10"/>',
 campaign:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15"/>',
 gem:'<path d="m3 8 5-5h8l5 5-9 13zm0 0h18m-13 0 4 13 4-13-4-5z"/>',
 tower:'<path d="M5 3v6l2 2-2 10h14l-2-10 2-2V3h-3v3h-3V3h-2v3H8V3Zm2 8h10m-5 4v6"/>',
 king:'<path d="M3 7l5 4 4-8 4 8 5-4-2 10H5Zm3 13h12"/>',
 swords:'<path d="M3 3l4 1 11 12-2 2L4 7zm11 16 6-6m-3 4 4 4m0-18-4 1-3 3m-4 7-3 4-2-2 3-4m-4 1 7 7m-4-3-4 4M21 3l-1 4-3 3"/>',
 ingot:'<path fill="currentColor" stroke-width="1" d="m1 17 3-8h10l-3 8zm13 0 2-7 6-5v7zM5 7l5-4h11l-6 4Z"/>',
 ore:'<path d="M3 11 8 5l7-2 6 8-4 8-10 2zm0 0 7 3 11-3m-11 3L8 5m2 9-3 7"/>',
 heat:'<path d="M13 2C15 10 7 9 8 5-6 24 25 29 20 10c-1 2-2 3-3 2 2-5-1-8-4-10ZM12 13q-5 7 1 8 4-1-1-8Z"/>',
 star:'<path d="M12 1 15 9l8 3-8 3-3 8-3-8-8-3 8-3z" fill="currentColor"/>',
 blast:'<path d="M14 2 3 14h8l-1 8 11-13h-8z" fill="currentColor"/>',
 shield:'<path d="M3 5l9-3 9 3v6q0 6-9 11-9-5-9-11Zm5 6h8m-4-4v8"/>',
 rush:'<path d="m5 6 6 6-6 6m8-12 6 6-6 6" stroke-width="3"/>',
 endless:'<path d="M12 12c-7-13-14 0-8 4 6 5 10-14 16-8 6 5-2 15-8 4Z"/>',
 check:'<path d="m3 12 6 6L21 5"/>', home:'<path d="m2 11 10-9 10 9h-3v10h-5v-7h-4v7H5V11Z"/>',
 book:'<path d="M4 4q4-2 8 1 4-3 8-1v15q-4-1-8 1-4-2-8-1ZM12 5v15"/>',
 left:'<path d="m4 12 8-9 8 9M12 4v17"/>',
 crown:'<path d="M2 6l6 6 4-9 4 9 6-6-3 13H5Zm3 10h14"/>'
}
export function icon(i){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[i]+'</svg>'}
export function helm(k){
 const accent=['#e9b357','#b1d9e9','#c393ff','#ff7133','#82dc74'][k]
 const mark=['M12 13 6 3l14 5M36 13l6-10-14 5','M15 9 12 1l12 4 12-4-3 8','M10 14 4 4l13 6 7-10 7 10 13-6-6 10','M11 14 8 2l10 10 7-10 5 10L42 1l-5 16','M13 17 2 12 3 3l6 6 10 1M35 17l11-5-1-9-6 6-10 1'][k]
 return '<svg viewBox="0 0 48 48" class="helm" aria-hidden="true"><g stroke="#090d14" stroke-width="1.3" stroke-linejoin="round"><path fill="'+accent+'" d="'+mark+'"/><path fill="#141b29" d="m24 4 15 9 5 19-20 13L4 32l5-19Z"/><path fill="'+accent+'" d="m24 4 13 9 3 9-16-4-16 4 3-9zM8 24l7 6 3 10L6 32zm32 0-7 6-3 10 12-8zM18 33l6-4 6 4-6 10Z"/><path fill="#fff" opacity=".47" d="m11 13 13-9-5 12-11 6z"/><path fill="#242330" d="m24 9 5 6-5 13-5-13z"/><path fill="#b3fffa" stroke="none" d="m12 22 9 2v4l-7-2zm24 0-9 2v4l7-2z"/><path fill="'+accent+'" d="m24 11 3 4-3 5-3-5z"/></g></svg>'
}
export function relicArt(n){
 let color=['#ffcb6e','#62efe1','#f29093','#c69afb','#9bd66c'][n%5],side=3+Math.floor(n/5)
 let runes=''
 for(let j=0;j<side;j++)runes+='<path transform="rotate('+j*360/side+' 30 30)" d="M30 2 35 15 30 23 25 15Z" fill="'+color+'" stroke="#573d26" stroke-width="1.2"/>'
 return '<svg viewBox="0 0 60 60" class="rune">'+runes+'<circle fill="#15222b" cx="30" cy="30" r="14" stroke="#fad985" stroke-width="2"/><g transform="translate(18,18)" fill="none" stroke="'+color+'" stroke-width="2" color="'+color+'">'+paths[['ore','gem','heat','tower','star'][n%5]]+'</g></svg>'
}
