/* ═══════════════════════════════════════════════════════════════════
   THE SCREENING ROOM: the watchlist.
   Both pages read this file: index.html (for the count on the TV on the
   shelf) and watchlist.html (the shelves themselves).

   TO ADD A SHOW, copy one line and change it. Order here is the order on
   the wall, so put new ones at the bottom.

     t    title, as you want it shown                      (required)
     y    year it came out (for a season, that season's year)
     c    country: "KR" Korea · "JP" Japan · "CN" China · "US" · "IN" ...
     g    genres, any of: Romance, Comedy, Melodrama, Thriller, Action,
          Crime, Legal, Medical, Fantasy, Healing, Coming-of-age,
          Period, Survival, Revenge   (new ones are fine, they get a chip)
     s    season number, only when you list seasons separately
     sy   first year of the show, only on season 2+ (helps the poster search)
     q    search text for the poster lookup, if the title alone is ambiguous
     tm   TVmaze show id, if you want to pin the exact show (from its URL:
          tvmaze.com/shows/91309/... -> 91309)
     img  your own poster, e.g. "assets/watch/the-glory.jpg"; this always
          wins over the automatic poster
     fav  true to hang a "Curator's pick" ribbon on it
     note one line of your own, shown in the placard
     k    "anime" puts it on the Anime shelf (everything else is shelved
          by country: Korea, then Japan & China)
     lbl  how the instalment is named on its plaque, when "Season N" isn't
          right, e.g. "Season 3 · Part 2" (s still picks the poster)
     film true for a film; it gets no TVmaze lookup
     sum  your own wall text, used when TVmaze has none (films)

   Posters and synopses are fetched from TVmaze in the visitor's browser
   and cached, so a new line needs nothing else. If a poster comes out
   wrong, add `q` or `tm`, or drop your own image in and set `img`.
   ═══════════════════════════════════════════════════════════════════ */
window.WATCHLIST = [
  { t:"It's Okay to Not Be Okay",        y:2020, c:"KR", g:["Romance","Healing"] },
  { t:"Queen of Tears",                  y:2024, c:"KR", g:["Romance","Melodrama"] },
  { t:"Descendants of the Sun",          y:2016, c:"KR", g:["Romance","Action"] },
  { t:"Hometown Cha-Cha-Cha",            y:2021, c:"KR", g:["Romance","Healing","Comedy"] },
  { t:"Business Proposal",               y:2022, c:"KR", g:["Romance","Comedy"] },
  { t:"Our Sticky Love",                 y:2026, c:"KR", g:["Romance","Comedy"] },
  { t:"The Glory",                       y:2022, c:"KR", g:["Thriller","Revenge"] },
  { t:"Bloodhounds",            s:1,     y:2023, c:"KR", g:["Action","Crime"] },
  { t:"Bloodhounds",            s:2,     y:2026, sy:2023, c:"KR", g:["Action","Crime"] },
  { t:"First Frost",                     y:2025, c:"CN", g:["Romance"] },
  { t:"When Life Gives You Tangerines",  y:2025, c:"KR", g:["Melodrama","Period"] },
  { t:"Extraordinary Attorney Woo",      y:2022, c:"KR", g:["Legal","Healing"] },
  { t:"Weak Hero Class 1",               y:2022, c:"KR", g:["Action","Coming-of-age"] },
  { t:"Weak Hero Class 2",               y:2025, c:"KR", g:["Action","Coming-of-age"] },
  { t:"Teach You a Lesson",              y:2026, c:"KR", g:["Action","Thriller"] },
  { t:"My Demon",                        y:2023, c:"KR", g:["Romance","Fantasy"] },
  { t:"Crash Landing on You",            y:2019, c:"KR", g:["Romance","Comedy"] },
  { t:"Twinkling Watermelon",            y:2023, c:"KR", g:["Fantasy","Coming-of-age"] },
  { t:"Alice in Borderland",    s:1,     y:2020, c:"JP", g:["Thriller","Survival"] },
  { t:"Alice in Borderland",    s:2,     y:2022, sy:2020, c:"JP", g:["Thriller","Survival"] },
  { t:"Alice in Borderland",    s:3,     y:2025, sy:2020, c:"JP", g:["Thriller","Survival"] },
  { t:"Vincenzo",                        y:2021, c:"KR", g:["Crime","Legal","Comedy"] },
  { t:"Can This Love Be Translated?",    y:2026, c:"KR", g:["Romance","Comedy"] },
  { t:"Trigger",                         y:2025, c:"KR", g:["Thriller","Crime"] },
  { t:"Sold Out on You",                 y:2025, c:"KR", g:["Romance","Comedy"] },
  { t:"The Trauma Code: Heroes on Call", y:2025, c:"KR", g:["Medical","Action"] },
  { t:"Agent Kim Reactivated",           y:2026, c:"KR", g:["Action","Thriller"] },
  { t:"Mr. Plankton",                    y:2024, c:"KR", g:["Romance","Melodrama"] },
  { t:"The Early Spring",                y:2026, c:"CN", g:["Romance"] },
  { t:"Hospital Playlist",      s:1,     y:2020, c:"KR", g:["Medical","Healing"] },
  { t:"Hospital Playlist",      s:2,     y:2021, sy:2020, c:"KR", g:["Medical","Healing"] },
  { t:"The Penthouse",          s:1,     y:2020, c:"KR", g:["Melodrama","Revenge"], q:"The Penthouse: War in Life" },
  { t:"The Penthouse",          s:2,     y:2021, sy:2020, c:"KR", g:["Melodrama","Revenge"], q:"The Penthouse: War in Life" },
  { t:"Doctor X: Mafia in White",        y:2026, c:"KR", g:["Medical","Thriller"], tm:91309 },
  { t:"The Penthouse",          s:3,     y:2021, sy:2020, c:"KR", g:["Melodrama","Revenge"], q:"The Penthouse: War in Life" },
  { t:"Twenty-Five Twenty-One",          y:2022, c:"KR", g:["Coming-of-age","Romance","Period"] },
  { t:"100 Days of Deception",           y:2026, c:"KR", g:["Period","Thriller","Romance"], tm:90249 },

  /* ── Anime ─────────────────────────────────────────────────────── */
  { t:"Death Note",                      y:2006, c:"JP", k:"anime", g:["Thriller","Supernatural"], tm:40 },
  { t:"Parasyte -the maxim-",            y:2014, c:"JP", k:"anime", g:["Horror","Action"], tm:1964 },
  { t:"Naruto",                          y:2002, c:"JP", k:"anime", g:["Action","Adventure"], tm:495 },
  { t:"Naruto Shippuden",                y:2007, c:"JP", k:"anime", g:["Action","Adventure"], tm:488 },
  { t:"Boruto: Naruto Next Generations", y:2017, c:"JP", k:"anime", g:["Action","Adventure"], tm:23796 },
  { t:"One Piece",                       y:1999, c:"JP", k:"anime", g:["Adventure","Action"], tm:1505 },
  { t:"Attack on Titan",        s:1,     y:2013, c:"JP", k:"anime", g:["Action","Survival"], tm:919 },
  { t:"Attack on Titan",        s:2,     y:2017, c:"JP", k:"anime", g:["Action","Survival"], tm:919 },
  { t:"Attack on Titan",        s:3,     y:2018, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"Season 3 · Part 1" },
  { t:"Attack on Titan",        s:3,     y:2019, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"Season 3 · Part 2" },
  { t:"Attack on Titan",        s:4,     y:2020, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"The Final Season · Part 1" },
  { t:"Attack on Titan",        s:4,     y:2022, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"The Final Season · Part 2" },
  { t:"Attack on Titan",        s:4,     y:2023, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"The Final Chapters · Special 1" },
  { t:"Attack on Titan",        s:4,     y:2023, c:"JP", k:"anime", g:["Action","Survival"], tm:919, lbl:"The Final Chapters · Special 2" },
  { t:"Jujutsu Kaisen",         s:1,     y:2020, c:"JP", k:"anime", g:["Action","Supernatural"], tm:48450 },
  { t:"Jujutsu Kaisen 0",                y:2021, c:"JP", k:"anime", g:["Action","Supernatural"], film:true,
    sum:"The prequel film. Yuta Okkotsu, haunted by the cursed spirit of his childhood friend Rika, is enrolled at Jujutsu High by Satoru Gojo and has to learn to control her before Suguru Geto comes to claim her power." },
  { t:"Jujutsu Kaisen",         s:2,     y:2023, c:"JP", k:"anime", g:["Action","Supernatural"], tm:48450, lbl:"Season 2 · Hidden Inventory & Shibuya Incident" },
  { t:"Jujutsu Kaisen",         s:3,     y:2026, c:"JP", k:"anime", g:["Action","Supernatural"], tm:48450, lbl:"Season 3 · The Culling Game" }
];
