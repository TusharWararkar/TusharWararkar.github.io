Tushar Wararkar - portfolio

THE PAGES
index.html          the portfolio (open this)
library.html        The Reading Room (books, with covers)
workshop.html       The Workshop (side projects: Know Your Chemical, Spendly,
                    Money meter)

HOW TO ADD THINGS
A drawing           1. put the picture in assets/art/
                    2. add one line to data/art.js (the steps are written there)
                    It then hangs in the Sketchbook, moves with the others and
                    opens in the pop-up viewer.
A book              add it at the bottom of data/books.js
A certificate       put the picture (name.webp) and a small copy 560 pixels wide
                    (name-s.webp) in assets/certificates/, then in index.html
                    find "To add a certificate" and copy one <li>. Only the
                    name shows; the dock and the viewer pick up the rest.
A project           copy one <article class="build"> block in workshop.html

WHAT MOVES ON THE HOME PAGE
The port            the scene at the top is driven by scrolling: the ship
                    berths, the crane lifts a tank container onto a truck, the
                    truck drives to the Auto & Farm plant and a new tractor or
                    SUV rolls out. Light theme is day, dark theme is night. On
                    very short windows it plays by itself instead.
In-house lab        assets/lab.js
The Sketchbook      the drawings glide past on their own; there is a pause button
The name            the big TUSHAR at the bottom (assets/sign.js): the crane
                    follows the mouse, a click drops the box
Visitors who ask their device for less motion get still pictures. Add ?still=1
to any page address to see that version.

THE FILES
assets/harbour.css      colours, type and the shared pieces, day and night
assets/effects.css/.js  the round cursor, the rippling background and the styles
                        of the pop-up viewer and the big name; on every page
assets/lightbox.js      the pop-up viewer (drawings and certificates)
assets/dock.js          the certificate names and the crane that brings each
                        certificate in
assets/theme-switch.css/.js
                        the sun/moon theme switch, on every page
assets/auto-scroll.js   moves the subject chips in the Reading Room, and tells
                        the buying cycle when to wait
assets/logo.svg         the TW logo on its own, for use elsewhere. The pages
                        carry their own copy, so changing this file alone does
                        not change the site.
assets/portrait.jpg     your photo (square crop of "Tushar AI.JPG")
assets/logos/           company logos for Experience, each with a -dark twin for
                        the dark theme. Suvira Energy is an SVG, sharp at any size.
assets/art/             the drawings: name.webp (full) and name-s.webp (small)
assets/certificates/    the certificates: name.webp (full) and name-s.webp (small)
assets/projects/        screenshots for the Workshop
assets/books/           optional: make this folder if you want to use your own
                        cover photos (img:"assets/books/name.jpg" in data/books.js)
projects/kyc/           Know Your Chemical, served live from the portfolio
projects/money-meter/   Money meter, served live from the portfolio, with its
                        Android app (MoneyMeter.apk, 107 KB). Copied from
                        "MT V2/money-meter-app"; copy again after changing the app.
Spendly APK             54 MB, too big for the site itself: belongs in a GitHub
                        Release (tag spendly-v1.0.0). Not uploaded yet, so its
                        download button is hidden in workshop.html; the note
                        there says how to bring it back.
Tushar_Wararkar_Resume.pdf
                        the résumé, next to index.html (keep this exact name)

Book covers load from Open Library and Google Books, so an internet
connection is needed to see them.
