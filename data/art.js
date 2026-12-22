/* ═══════════════════════════════════════════════════════════════════
   THE SKETCHBOOK: the list of drawings on the home page (After hours).

   TO ADD A DRAWING
     1. Put the picture in the folder  assets/art/
        (JPG, PNG or WebP. Upright works best, and keep it under about
        1 MB: a photo straight from a phone is far bigger than it needs.)
     2. Copy one line below, change it, and put a comma after it.

     img     the picture, e.g. "assets/art/my-drawing.jpg"      (required)
     t       who or what it shows                               (required)
     from    the series it comes from; leave it out for your own ideas
     small   a smaller copy for the row, if you have one. It only makes
             the page load faster; without it, `img` is used.

   The order here is the order on the line. To take one down, delete its
   line. The count on the container updates by itself.
   ═══════════════════════════════════════════════════════════════════ */
window.ART = [
  { img:"assets/art/gojo.webp",      small:"assets/art/gojo-s.webp",      t:"Gojo",              from:"Jujutsu Kaisen" },
  { img:"assets/art/naruto.webp",    small:"assets/art/naruto-s.webp",    t:"Naruto, Sage Mode", from:"Naruto" },
  { img:"assets/art/shanks.webp",    small:"assets/art/shanks-s.webp",    t:"Shanks",            from:"One Piece" },
  { img:"assets/art/itadori.webp",   small:"assets/art/itadori-s.webp",   t:"Yuji Itadori",      from:"Jujutsu Kaisen" },
  { img:"assets/art/sanji.webp",     small:"assets/art/sanji-s.webp",     t:"Sanji",             from:"One Piece" },
  { img:"assets/art/minato.webp",    small:"assets/art/minato-s.webp",    t:"Minato",            from:"Naruto" },
  { img:"assets/art/crocodile.webp", small:"assets/art/crocodile-s.webp", t:"Crocodile",         from:"One Piece" }
];
