/* ═══════════════════════════════════════════════════════════════════
   THE READING ROOM: the book list.
   Both pages read this file: index.html (the spines on the wall shelf)
   and library.html (the Reading Room itself).

   TO ADD A BOOK, copy one line and change it. Order here is the order
   on the shelf, so put new ones at the bottom.

     t       title                                               (required)
     a       author
     short   shorter label for the narrow spine, if the title is long
     sub     subtitle
     tag     subject: History, Memoir, Philosophy, Fiction, Essay,
             Science, Crime, Reportage ... (new ones get their own chip)
     colour  spine and cloth colour, e.g. "#8A5A2B"
     isbn    pins the exact edition's cover (most reliable)
     img     your own cover, e.g. "assets/books/the-alchemist.jpg";
             this always wins over the automatic cover
     fav     true for a "Staff pick" flag
     note    one line of your own, shown on the catalogue card

   Covers and descriptions come from Open Library and Google Books in the
   visitor's browser, and are cached. If a cover comes out wrong, add the
   `isbn` from the back of your copy, or drop a photo in and set `img`.
   ═══════════════════════════════════════════════════════════════════ */
window.BOOKS = [
  { t:"The History of Maryul Ladakh", short:"Maryul Ladakh",
    a:"Tashi Rabgias", tag:"History", colour:"#8A5A2B" },
  { t:"Behind Bars in Byculla", short:"Byculla",
    a:"Jigna Vora", tag:"Memoir", colour:"#5E4A7A" },
  { t:"To Have or To Be?", short:"To Have or To Be?",
    a:"Erich Fromm", tag:"Philosophy", colour:"#2F5D50" },
  { t:"The Path of Perfection", short:"Path of Perfection",
    a:"A. C. Bhaktivedanta Swami Prabhupada", tag:"Philosophy", colour:"#B07A1E" },
  { t:"After the Darkness", short:"After the Darkness",
    a:"Sidney Sheldon", tag:"Fiction", colour:"#7A2F3A" },
  { t:"The Doctor and the Saint", short:"Doctor & the Saint",
    a:"Arundhati Roy", tag:"Essay", colour:"#2B4A6F" },
  { t:"The Alchemist", short:"The Alchemist",
    a:"Paulo Coelho", tag:"Fiction", colour:"#C08A2E" },
  { t:"The Accidental Scientist", short:"Accidental Scientist",
    a:"Graeme Donald", tag:"Science", colour:"#1F6B63",
    sub:"The Role of Chance and Luck in Scientific Discovery" },
  { t:"Death at the Sanatorium", short:"Death at the Sanatorium",
    a:"Ragnar Jónasson", tag:"Crime", colour:"#3E5A34" },
  { t:"Harvest of Hate", short:"Harvest of Hate",
    a:"Valson Thampu", tag:"Reportage", colour:"#8A3A22",
    sub:"Gujarat Under Siege" }
];
