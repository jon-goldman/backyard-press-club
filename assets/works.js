/*
  Backyard Press Club: every work, in catalog order.
  This one file feeds the Shop, the Catalog and the quick look.

  To add a work, copy one block and change it:
    no        catalog number, in order (BPC–001, BPC–002 ...)
    title     name of the piece
    type      "Print", "Zine", "Poster" or "Book"
    inks      ink names from INKS below, in print order
    size      e.g. "A3 · 297 × 420 mm"
    pages     zines and books only, e.g. "24 pages"
    frame     the standard frame size it fits, e.g. "11 × 17 in" (shown on the print's page)
    frameOutside  optional, the outside size of the frame sold with it, e.g. "13 × 19 in" (shown before the size it fits)
    edition   number of copies (leave "" for an open, unsigned run; use "?" to leave the Edition row off until the edition is confirmed)
    paper     paper stock
    year      year printed
    price     unframed price, shown as written, e.g. "$45"
    framed    framed price, or "" if not offered framed
    status    "available", "sold-out" or "preorder" (for sale before the run is printed)
    image     photo of the print, e.g. "images/bpc-001.jpg" (leave "" to show an ink sketch)
    detail    optional close-up (not shown on the site for now), e.g. "images/bpc-001-detail.jpg"
    photo     optional second view on the print's page, e.g. a framed photo: "images/photos/bpc-001.jpg"
    photos    optional more photos for the Photo view, close-ups first after "photo": ["images/photos/bpc-001-2.jpg"]
    layers    optional, one image per ink in print order (ink color on transparent), for Layers and Ink by ink
    layersFit   optional, for layers framed differently from the scan: how each layer sits on the sheet, as the
                CSS matrix a, b, c, d and then the move right and down as a share of the sheet's width and height
    layersFrom  "scan" when the layers were split from the scan because no separation file survives
    buy       the Stripe Payment Link for the unframed print (leave "" until it exists)
    buyFramed the Stripe Payment Link for the framed version, if offered (pickup in Brooklyn, no shipping)
    about     one or two sentences for the quick look
*/

window.BPC_INKS = {
  'Federal Blue':     '#3255a4',
  'Sunflower':        '#ffb511',
  'Teal':             '#00838a',
  'Orange':           '#ff6c2f',
  'Green':            '#00a95c',
  'Aqua':             '#5ec8e5',
  'Brown':            '#925f52',
  'Black':            '#3d3b38',
  'Bright Red':       '#f15060',
  'Kelly Green':      '#67b346',
  'Purple':           '#765ba7',
  'Fluorescent Pink': '#ff48b0',
  'Scarlet':          '#f65058',
  'Cornflower':       '#62a8e5',
  'Blue':             '#0078bf',
  'Violet':           '#9d7ad2',
  'Light Lime':       '#e3ff00',
  'Yellow':           '#ffe800',
  'Mist':             '#d5e4c0',
  'Bisque':           '#f2cdcf',
  'Mint':             '#82d8d5'
};

/* Inks shown in the picker on the Riso printing page. */
/* Email signup: the free Mailchimp audience "Backyard Press Club" (single opt-in, so no
   confirmation email). Address from Audience → Signup forms → Embedded form; "" shows "coming soon". */
window.BPC_SIGNUP_FORM = 'https://github.us19.list-manage.com/subscribe/post?u=09948760c456d0d89e0197565&id=e2750c99cb';

/* Cart: the address of the checkout Worker (worker/cart.js, see README "Cart"), e.g.
   "https://bpc-cart.example.workers.dev". Leave "" and the site shows Buy now only, no cart. */
window.BPC_CART_API = 'https://bpc-cart.riso-studio-7k.workers.dev';

/* Visitor stats: the site code of a free GoatCounter account (goatcounter.com, no cookies,
   no banner needed). For https://backyardpressclub.goatcounter.com the code is "backyardpressclub".
   Leave "" and nothing is counted. */
window.BPC_GOATCOUNTER = 'backyardpressclub';

window.BPC_DRUMS = ['Teal', 'Sunflower', 'Bright Red', 'Scarlet', 'Kelly Green', 'Aqua', 'Blue', 'Purple', 'Black'];

/* Every work is a collaboration between Ezgi Eyigor and Jon Goldman, so there is no per-print artist. */
var TREE_ABOUT = 'A tree at Lake Tahoe, shot on 35mm film and mirrored, printed in two inks that sit a little off-register. The first run sold out at the Brooklyn Fine Art Print Fair in a day and a half.';

window.BPC_WORKS = [
  { no: 'BPC–001', title: 'Green Water', type: 'Print', inks: ['Sunflower', 'Light Lime', 'Kelly Green', 'Blue'], size: '10.5 × 16.25 in', frame: '11 × 17 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$60', framed: '$120', status: 'available',
    image: 'images/green-water.jpg', layers: ['images/layers/green-water-1.webp', 'images/layers/green-water-2.webp', 'images/layers/green-water-3.webp', 'images/layers/green-water-4.webp'], photo: 'images/photos/green-water.jpg', detail: 'images/green-water-detail.jpg', buy: 'https://buy.stripe.com/fZucN54vE90q9RDfyn4Rq0y', buyFramed: 'https://buy.stripe.com/5kQ4gzfaia4ud3P1Hx4Rq04',
    about: 'Water at Akyaka, on the Turkish coast, from a 35mm photo, with leaves reflected on the surface. Printed in four inks and signed and numbered in pencil by both of us.' },
  { no: 'BPC–002', title: 'Untitled (Tree Composition)', type: 'Print', inks: ['Sunflower', 'Bright Red'], size: '10 × 15 in', frame: '11 × 17 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$95', status: 'available',
    image: 'images/tree-sunflower-red.jpg', photo: 'images/photos/tree-sunflower-red.jpg', layers: ['images/layers/tree-sunflower-red-1.webp', 'images/layers/tree-sunflower-red-2.webp'], detail: 'images/tree-sunflower-red-detail.jpg', buy: 'https://buy.stripe.com/8x228r2nw2C24xjbi74Rq01', buyFramed: 'https://buy.stripe.com/eVq00jaU24Ka6Fr71R4Rq05', about: TREE_ABOUT },
  { no: 'BPC–003', title: 'Untitled (Tree Composition)', type: 'Print', inks: ['Purple', 'Fluorescent Pink'], size: '10 × 15 in', frame: '11 × 17 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$95', status: 'available',
    image: 'images/tree-purple-pink.jpg', photo: 'images/photos/tree-purple-pink.jpg', layers: ['images/layers/tree-purple-pink-1.webp', 'images/layers/tree-purple-pink-2.webp'], detail: 'images/tree-purple-pink-detail.jpg', buy: 'https://buy.stripe.com/7sY4gzbY62C2e7Tdqf4Rq02', buyFramed: 'https://buy.stripe.com/14AbJ15zI6SibZL85V4Rq06', about: TREE_ABOUT },
  { no: 'BPC–004', title: 'Untitled (Tree Composition)', type: 'Print', inks: ['Kelly Green', 'Teal'], size: '10 × 15 in', frame: '11 × 17 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$95', status: 'available',
    image: 'images/tree-green-teal.jpg', photo: 'images/photos/tree-green-teal.jpg', layers: ['images/layers/tree-green-teal-1.webp', 'images/layers/tree-green-teal-2.webp'], detail: 'images/tree-green-teal-detail.jpg', buy: 'https://buy.stripe.com/7sY6oHgem4Ka0h3fyn4Rq03', buyFramed: 'https://buy.stripe.com/5kQdR9d2aekKbZL3PF4Rq07', about: TREE_ABOUT },
  { no: 'BPC–005', title: 'Matador', type: 'Print', inks: ['Scarlet', 'Purple', 'Black'], size: '15 × 10.5 in', frame: '11 × 17 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$95', status: 'available',
    image: 'images/matador.jpg', layers: ['images/layers/matador-1.webp', 'images/layers/matador-2.webp', 'images/layers/matador-3.webp'], photo: 'images/photos/matador.jpg', detail: 'images/matador-detail.jpg', buy: 'https://buy.stripe.com/cNi6oHaU26SifbXcmb4Rq08', buyFramed: 'https://buy.stripe.com/28E6oH1js6Sigg185V4Rq0G',
    about: 'A bullfight, from an old family photo that was last printed in 2003. We left in the seams from the old scan.' },
  { no: 'BPC–006', title: 'Water Stone Gradient', type: 'Postcard', inks: ['Fluorescent Pink', 'Black', 'Blue', 'Sunflower'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/water-stone-gradient.jpg', layers: ['images/layers/water-stone-gradient-1.webp', 'images/layers/water-stone-gradient-2.webp', 'images/layers/water-stone-gradient-3.webp', 'images/layers/water-stone-gradient-4.webp'], detail: '', buy: 'https://buy.stripe.com/7sY28rd2a1xY8Nzbi74Rq0p', about: 'A narrow cove between two cliffs. The water goes from dark blue to pale green over the rocks.' },
  { no: 'BPC–007', title: 'Sparkle', type: 'Postcard', inks: ['Aqua', 'Blue'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/sparkle.jpg', layers: ['images/layers/sparkle-1.webp', 'images/layers/sparkle-2.webp'], layersFrom: 'scan', detail: '', buy: 'https://buy.stripe.com/3cI8wP8LUdgG5Bn4TJ4Rq0q', about: 'Sun on dark water. The bright spots are bare paper.' },
  { no: 'BPC–008', title: 'Seeing Through Trees', type: 'Postcard', inks: ['Sunflower', 'Fluorescent Pink', 'Blue', 'Black'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/seeing-through-trees.jpg', photo: 'images/photos/seeing-through-trees.jpg', layers: ['images/layers/seeing-through-trees-1.webp', 'images/layers/seeing-through-trees-2.webp', 'images/layers/seeing-through-trees-3.webp', 'images/layers/seeing-through-trees-4.webp'], detail: '', buy: 'https://buy.stripe.com/5kQdR91js7Wm6Frfyn4Rq0r', about: 'A lake at dusk through a gap in the pines. The film camera’s date stamp is still in the corner.' },
  { no: 'BPC–009', title: 'Rainbowburn', type: 'Postcard', inks: ['Aqua', 'Scarlet', 'Sunflower', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/rainbowburn.jpg', photo: 'images/photos/rainbowburn.jpg', layers: ['images/layers/rainbowburn-1.webp', 'images/layers/rainbowburn-2.webp', 'images/layers/rainbowburn-3.webp', 'images/layers/rainbowburn-4.webp'], detail: '', buy: 'https://buy.stripe.com/fZudR93rAgsSe7T99Z4Rq0s', about: 'The Golden Gate Bridge from across the bay, with an orange and pink light leak down one side.' },
  { no: 'BPC–010', title: 'Flowers Up', type: 'Postcard', inks: ['Fluorescent Pink', 'Black', 'Blue', 'Sunflower'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/flowers-up.jpg', photo: 'images/photos/flowers-up.jpg', layers: ['images/layers/flowers-up-1.webp', 'images/layers/flowers-up-2.webp', 'images/layers/flowers-up-3.webp', 'images/layers/flowers-up-4.webp'], detail: '', buy: 'https://buy.stripe.com/28EaEXaU27Wmgg1gCr4Rq0t', about: 'Looking straight up into a tree in bloom.' },
  { no: 'BPC–011', title: 'Foliage', type: 'Print', inks: ['Scarlet', 'Purple'], size: '8 × 10 in', frame: '8 × 10 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available',
    image: 'images/foliage.jpg', layers: ['images/layers/foliage-1.webp', 'images/layers/foliage-2.webp'], detail: '', buy: 'https://buy.stripe.com/3cIfZhe6e2C23tfeuj4Rq0w', about: 'Fallen petals, from a 2019 photo. Purple printed over Scarlet. The image is 6 × 9 in with a white border.' },
  { no: 'BPC–012', title: 'Flowers 4', type: 'Print', inks: ['Aqua', 'Scarlet', 'Sunflower', 'Violet'], size: '10 × 8 in', frame: '8 × 10 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available',
    image: 'images/flowers-4.jpg', layers: ['images/layers/flowers-4-1.webp', 'images/layers/flowers-4-2.webp', 'images/layers/flowers-4-3.webp', 'images/layers/flowers-4-4.webp'], detail: '', buy: 'https://buy.stripe.com/eVq3cv9PY90q6Frfyn4Rq0x', about: 'White flowers over red, violet and blue. The image is 9 × 6 in with a white border.' },
  { no: 'BPC–013', title: 'Dark Water', type: 'Postcard', inks: ['Sunflower', 'Fluorescent Pink', 'Blue', 'Black'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/dark-water.jpg', photo: 'images/photos/dark-water.jpg', layers: ['images/layers/dark-water-1.webp', 'images/layers/dark-water-2.webp', 'images/layers/dark-water-3.webp', 'images/layers/dark-water-4.webp'], detail: '', buy: 'https://buy.stripe.com/aFadR9e6ea4u8Nz71R4Rq0u', about: 'Water in the evening, almost black, with a little light on the ripples.' },
  { no: 'BPC–014', title: 'Blue Water', type: 'Print', inks: ['Aqua', 'Cornflower', 'Kelly Green'], size: '11 × 17 in', frame: '11 × 17 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '', status: 'available',
    image: 'images/blue-water.jpg', layers: ['images/layers/blue-water-1.webp', 'images/layers/blue-water-2.webp', 'images/layers/blue-water-3.webp'], detail: '', buy: 'https://buy.stripe.com/dRm6oHgem1xYgg11Hx4Rq0h', about: 'Light on the bottom of a swimming pool.' },
  /* BPC–015 to 018 (Dec 1): the four other postcards. Inks are read from the separation file names
     (Rounds/2026-09-20 and 2026-09-27); titles are the working names. Stripe links made Dec 2. */
  { no: 'BPC–015', title: 'Island at Sunset', type: 'Postcard', inks: ['Fluorescent Pink', 'Black', 'Blue', 'Sunflower'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/island-at-sunset.jpg', photo: 'images/photos/island-at-sunset.jpg', photos: ['images/photos/island-at-sunset-2.jpg', 'images/photos/island-at-sunset-3.jpg'], detail: '', buy: 'https://buy.stripe.com/7sY4gz0foccC0h34TJ4Rq0C', about: 'A small island at sunset, with a buoy in the water in front of it.' },
  { no: 'BPC–016', title: 'Birdie', type: 'Postcard', inks: ['Sunflower', 'Bright Red', 'Teal', 'Purple'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/birdie.jpg', photo: 'images/photos/birdie.jpg', detail: '', buy: 'https://buy.stripe.com/14AaEX3rA2C22pb71R4Rq0D', about: 'Two small birds, face to face.' },
  { no: 'BPC–017', title: 'Tram', type: 'Postcard', inks: ['Sunflower', 'Bright Red', 'Teal', 'Purple'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/tram.jpg', photo: 'images/photos/tram.jpg', detail: '', buy: 'https://buy.stripe.com/6oUbJ1e6eb8ye7Tae34Rq0E', about: 'A red tram under its wires, with a pale sky above.' },
  { no: 'BPC–018', title: 'Rhode Island', type: 'Postcard', inks: ['Mist', 'Bisque', 'Black', 'Mint'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/rhode-island.jpg', photo: 'images/photos/rhode-island.jpg', detail: '', buy: 'https://buy.stripe.com/aFadR9aU26Si6FrgCr4Rq0F', about: 'A boardwalk over the water in Rhode Island, with one person walking at the far end.' },
  /* BPC–019 to 034 (Dec 18): the keepers from the 12/14 "Print table" session, pressed Dec 16.,
     Postcards: 12 good copies of each. Letter prints: one sheet each, copies to confirm. Titles are working names.
     Stripe links made Dec 18 (postcards ship free, letter prints $8 flat, quantity 1). */
  { no: 'BPC–019', title: 'Interior', type: 'Print', inks: ['Aqua', 'Sunflower', 'Scarlet'], size: '11 × 8.5 in', frame: '8.5 × 11 in', pages: '', edition: '?', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available',
    image: 'images/interior.jpg', layers: ['images/layers/interior-1.webp', 'images/layers/interior-2.webp', 'images/layers/interior-3.webp'], detail: '', buy: 'https://buy.stripe.com/3cI00je6eekKbZLbi74Rq0T', about: 'A sunny room with plants on the windowsill.' },
  { no: 'BPC–020', title: 'Seeing Through Trees', type: 'Print', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '8.5 × 11 in', frame: '8.5 × 11 in', pages: '', edition: '?', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/seeing-through-trees-print.jpg', layers: ['images/layers/seeing-through-trees-print-1.webp', 'images/layers/seeing-through-trees-print-2.webp', 'images/layers/seeing-through-trees-print-3.webp', 'images/layers/seeing-through-trees-print-4.webp'], detail: '', buy: 'https://buy.stripe.com/fZuaEX9PY90q1l7fyn4Rq0U', about: 'A lake at dusk through a gap in the pines.' },
  { no: 'BPC–021', title: 'I Don\'t Remember', type: 'Print', inks: ['Aqua', 'Scarlet'], size: '8.5 × 11 in', frame: '8.5 × 11 in', pages: '', edition: '?', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available',
    image: 'images/i-dont-remember.jpg', layers: ['images/layers/i-dont-remember-1.webp', 'images/layers/i-dont-remember-2.webp'], detail: '', buy: 'https://buy.stripe.com/3cI9AT0fo6Si5Bn3PF4Rq0V', about: 'A small boat on a flat sea under a pale sky.' },
  { no: 'BPC–022', title: 'Bozcaada', type: 'Print', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '11 × 8.5 in', frame: '8.5 × 11 in', pages: '', edition: '?', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'available',
    image: 'images/bozcada.jpg', layers: ['images/layers/bozcada-1.webp', 'images/layers/bozcada-2.webp', 'images/layers/bozcada-3.webp', 'images/layers/bozcada-4.webp'], detail: '', buy: 'https://buy.stripe.com/8x214n0fo6Si2pb0Dt4Rq0W', about: 'The sea off Bozcaada nine times, each square turned and printed in a different mix of inks.' },
  { no: 'BPC–023', title: 'Dark Water', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Contour',
    image: 'images/dark-water-contour.jpg', photo: 'images/photos/dark-water-contour.jpg', photos: ['images/photos/dark-water-contour-2.jpg', 'images/photos/dark-water-contour-3.jpg'], layers: ['images/layers/dark-water-contour-1.webp', 'images/layers/dark-water-contour-2.webp', 'images/layers/dark-water-contour-3.webp', 'images/layers/dark-water-contour-4.webp'], detail: '', buy: 'https://buy.stripe.com/dRm28r3rAfoOgg15XN4Rq0H', about: 'Water in the evening, traced into contour lines, so the ripples print as bands of color.' },
  { no: 'BPC–024', title: 'Dark Water', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/dark-water-violet.jpg', photo: 'images/photos/dark-water-violet.jpg', photos: ['images/photos/dark-water-violet-2.jpg', 'images/photos/dark-water-violet-3.jpg'], layers: ['images/layers/dark-water-violet-1.webp', 'images/layers/dark-water-violet-2.webp', 'images/layers/dark-water-violet-3.webp', 'images/layers/dark-water-violet-4.webp'], detail: '', buy: 'https://buy.stripe.com/14AcN5gemccCfbX1Hx4Rq0I', about: 'Water in the evening, almost black, with red light on the ripples.' },
  { no: 'BPC–025', title: 'Tram', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/tram-violet.jpg', layers: ['images/layers/tram-violet-1.webp', 'images/layers/tram-violet-2.webp', 'images/layers/tram-violet-3.webp', 'images/layers/tram-violet-4.webp'], layersFit: [1.0822, 0.0024, 0.001, 1.071, -0.081, -0.0304], detail: '', buy: 'https://buy.stripe.com/aFa4gz8LU6SiaVH0Dt4Rq0J', about: 'A tram under its wires, with a mosque behind it and a pale sky above.' },
  { no: 'BPC–026', title: 'Flight Path', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/flight-path.jpg', layers: ['images/layers/flight-path-1.webp', 'images/layers/flight-path-2.webp', 'images/layers/flight-path-3.webp', 'images/layers/flight-path-4.webp'], detail: '', buy: 'https://buy.stripe.com/7sY14n1js3G68Nz4TJ4Rq0K', about: 'A runway from the air, from a 1968 photo.' },
  { no: 'BPC–027', title: 'Flight Path', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Pixels',
    image: 'images/flight-path-pixels.jpg', layers: ['images/layers/flight-path-pixels-1.webp', 'images/layers/flight-path-pixels-2.webp', 'images/layers/flight-path-pixels-3.webp', 'images/layers/flight-path-pixels-4.webp'], detail: '', buy: 'https://buy.stripe.com/bJe4gz4vE4Ka3tf71R4Rq0L', about: 'A runway from the air, from a 1968 photo, with the ground broken into big squares of color.' },
  { no: 'BPC–028', title: 'Another Bridge', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/another-bridge.jpg', photo: 'images/photos/another-bridge.jpg', photos: ['images/photos/another-bridge-2.jpg', 'images/photos/another-bridge-3.jpg'], layers: ['images/layers/another-bridge-1.webp', 'images/layers/another-bridge-2.webp', 'images/layers/another-bridge-3.webp', 'images/layers/another-bridge-4.webp'], detail: '', buy: 'https://buy.stripe.com/4gM7sL7HQb8y4xjcmb4Rq0M', about: 'The Golden Gate Bridge from below, on a clear day.' },
  { no: 'BPC–029', title: 'Another Bridge', type: 'Postcard', inks: ['Aqua', 'Scarlet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/another-bridge-red.jpg', photo: 'images/photos/another-bridge-red.jpg', photos: ['images/photos/another-bridge-red-2.jpg', 'images/photos/another-bridge-red-3.jpg'], layers: ['images/layers/another-bridge-red-1.webp', 'images/layers/another-bridge-red-2.webp'], detail: '', buy: 'https://buy.stripe.com/dRm28raU2gsSbZL0Dt4Rq0N', about: 'The Golden Gate Bridge from below, under a red sky.' },
  { no: 'BPC–030', title: 'Lanterns', type: 'Postcard', inks: ['Aqua', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Mirrored',
    image: 'images/lanterns.jpg', photo: 'images/photos/lanterns.jpg', photos: ['images/photos/lanterns-2.jpg', 'images/photos/lanterns-3.jpg'], layers: ['images/layers/lanterns-1.webp', 'images/layers/lanterns-2.webp', 'images/layers/lanterns-3.webp'], detail: '', buy: 'https://buy.stripe.com/5kQ14ne6e6Si0h35XN4Rq0O', about: 'A street lamp hung with red paper lanterns, mirrored down the middle.' },
  { no: 'BPC–031', title: 'Cat', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/cat.jpg', photo: 'images/photos/cat.jpg', photos: ['images/photos/cat-2.jpg', 'images/photos/cat-3.jpg'], layers: ['images/layers/cat-1.webp', 'images/layers/cat-2.webp', 'images/layers/cat-3.webp'], layersFit: [1.0552, -0.006, 0.0025, 1.0563, -0.0038, -0.0527], detail: '', buy: 'https://buy.stripe.com/7sYcN55zI1xY2pbgCr4Rq0P', about: 'A tabby cat, mirrored top to bottom.' },
  { no: 'BPC–032', title: 'Orchid', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/orchid.jpg', photo: 'images/photos/orchid.jpg', photos: ['images/photos/orchid-2.jpg', 'images/photos/orchid-3.jpg'], layers: ['images/layers/orchid-1.webp', 'images/layers/orchid-2.webp', 'images/layers/orchid-3.webp', 'images/layers/orchid-4.webp'], layersFit: [1.0437, -0.0069, 0.0102, 1.0485, -0.0239, 0.0004], detail: '', buy: 'https://buy.stripe.com/3cIaEX9PYgsSaVH0Dt4Rq0Q', about: 'An orange orchid, traced into contour lines.' },
  { no: 'BPC–033', title: 'Turkish Street', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/turkish-street.jpg', layers: ['images/layers/turkish-street-1.webp', 'images/layers/turkish-street-2.webp', 'images/layers/turkish-street-3.webp', 'images/layers/turkish-street-4.webp'], detail: '', buy: 'https://buy.stripe.com/4gM7sL1js5Oe3tfbi74Rq0R', about: 'A narrow street in Turkey, with laundry on the balconies and a tree in bloom.' },
  { no: 'BPC–034', title: 'Misty Trees', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/misty-trees.jpg', photo: 'images/photos/misty-trees.jpg', photos: ['images/photos/misty-trees-2.jpg', 'images/photos/misty-trees-3.jpg'], layers: ['images/layers/misty-trees-1.webp', 'images/layers/misty-trees-2.webp', 'images/layers/misty-trees-3.webp', 'images/layers/misty-trees-4.webp'], detail: '', buy: 'https://buy.stripe.com/eVq4gz9PY5Oegg185V4Rq0S', about: 'Fog lifting off a wooded hillside.' },
  { no: 'BPC–035', title: 'Lanterns', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available', colorway: 'Aqua, Sunflower, Scarlet and Violet',
    image: 'images/lanterns-color.jpg', photo: 'images/photos/lanterns-color.jpg', photos: ['images/photos/lanterns-color-2.jpg', 'images/photos/lanterns-color-3.jpg'], layers: ['images/layers/lanterns-color-1.webp', 'images/layers/lanterns-color-2.webp', 'images/layers/lanterns-color-3.webp', 'images/layers/lanterns-color-4.webp'], detail: '', buy: 'https://buy.stripe.com/9B65kD0fogsS7Jv3PF4Rq0X', about: 'A street lamp and red paper lanterns against a blue sky.' },
  { no: 'BPC–036', title: 'In Motion', type: 'Postcard', inks: ['Aqua', 'Sunflower', 'Scarlet', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/in-motion.jpg', photo: 'images/photos/in-motion.jpg', photos: ['images/photos/in-motion-2.jpg', 'images/photos/in-motion-3.jpg'], layers: ['images/layers/in-motion-1.webp', 'images/layers/in-motion-2.webp', 'images/layers/in-motion-3.webp', 'images/layers/in-motion-4.webp'], detail: '', buy: 'https://buy.stripe.com/4gM9AT6DM6SifbX5XN4Rq0Y', about: 'Something white going past, too fast for the camera.' },
  // Wavy Lights (Dec 25, Jon: same prices as Matador; size corrected Dec 29). Jon named scarlet, purple and black; the yellow shows in the scan. No layers: no final separation file.
  { no: 'BPC–037', title: 'Wavy Lights', type: 'Print', inks: ['Yellow', 'Scarlet', 'Purple', 'Black'], size: '16.25 × 10.75 in', frame: '11 × 17 in', frameOutside: '13 × 19 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$95', status: 'available',
    image: 'images/wavy-lights.jpg', photo: 'images/photos/wavy-lights.jpg', photos: ['images/photos/wavy-lights-2.jpg', 'images/photos/wavy-lights-3.jpg'], detail: '', buy: 'https://buy.stripe.com/fZu8wP0fo3G61l75XN4Rq0Z', buyFramed: 'https://buy.stripe.com/fZufZh5zI90q7Jv2LB4Rq10',
    about: 'Lights at night, drawn into loops and waves by a moving camera.' },
  { no: 'BPC–038', title: 'Railings', type: 'Postcard', inks: ['Aqua', 'Scarlet', 'Sunflower', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/railings.jpg', photo: 'images/photos/railings.jpg', photos: ['images/photos/railings-2.jpg', 'images/photos/railings-3.jpg'], layers: ['images/layers/railings-1.webp', 'images/layers/railings-2.webp', 'images/layers/railings-3.webp', 'images/layers/railings-4.webp'], detail: '', buy: 'https://buy.stripe.com/8x24gz2nwccCgg1ae34Rq11', about: 'Rows of railings in bands of blue, orange, green and red.' }
];

/* Shop order (Nov 29, Jon: "put the best pieces first"): catalog numbers, best first.
   The Shop shows works in this order; anything not listed follows, newest first.
   Sold-out works still move to the end. To reorder, move the numbers around. */
window.BPC_SHOP_ORDER = [
  'BPC–001', // Green Water
  'BPC–002', // Tree Composition, Sunflower and Bright Red (first run sold out at the fair)
  'BPC–005', // Matador
  'BPC–014', // Blue Water
  'BPC–037', // Wavy Lights
  'BPC–003', // Tree Composition, Purple and Fluorescent Pink
  'BPC–012', // Flowers 4
  'BPC–004', // Tree Composition, Kelly Green and Teal
  'BPC–011', // Foliage
  'BPC–010', // Flowers Up (postcards from here)
  'BPC–006', // Water Stone Gradient
  'BPC–013', // Dark Water
  'BPC–007', // Sparkle
  'BPC–008', // Seeing Through Trees
  'BPC–009', // Rainbowburn
  'BPC–015', // Island at Sunset
  'BPC–016', // Birdie
  'BPC–017', // Tram
  'BPC–018'  // Rhode Island
];

/* The opening of the shop (Dec 18, Jon): these prints edge to edge, one at a time, swipe for the next.
   Catalog numbers, in order. Leave [] to use the first four prints in shop order. */
window.BPC_LEAD = [
  'BPC–001', // Green Water
  'BPC–002', // Tree Composition, Sunflower and Bright Red
  'BPC–005', // Matador
  'BPC–012'  // Flowers 4 (Jon, Dec 18: not Blue Water)
];

/* Sets: several works sold together on one Stripe Payment Link (Nov 28, Jon approved).
   items   catalog numbers in the set
   buy     the set's Payment Link (leave "" until it exists) */
window.BPC_SETS = [
  { id: 'postcard-set', title: 'Postcard set', price: '$25',
    items: ['BPC–006', 'BPC–007', 'BPC–008', 'BPC–009', 'BPC–010', 'BPC–013'],
    about: 'All six postcards, one of each. Free shipping in the US.',
    buy: 'https://buy.stripe.com/3cIbJ14vEccC1l74TJ4Rq0v' },
  // unit names what is in the set; shipping: 'flat' charges the $8 print rate (sets ship free otherwise).
  { id: 'tree-set', title: 'Tree set', price: '$120', unit: 'prints', shipping: 'flat',
    items: ['BPC–002', 'BPC–003', 'BPC–004'],
    about: 'Untitled (Tree Composition) in all three colorways, one of each.',
    buy: 'https://buy.stripe.com/dRmbJ1e6e1xY2pb85V4Rq0z' }
];

/* Image sizes in pixels (made by tools/build.py, do not edit by hand) */
window.BPC_IMAGE_SIZES = { "images/green-water.jpg": [1039, 1600], "images/1200/green-water.jpg": [779, 1200], "images/480/green-water.jpg": [312, 480], "images/tree-sunflower-red.jpg": [1065, 1600], "images/1200/tree-sunflower-red.jpg": [799, 1200], "images/480/tree-sunflower-red.jpg": [320, 480], "images/tree-purple-pink.jpg": [1066, 1600], "images/1200/tree-purple-pink.jpg": [800, 1200], "images/480/tree-purple-pink.jpg": [320, 480], "images/tree-green-teal.jpg": [1065, 1600], "images/1200/tree-green-teal.jpg": [799, 1200], "images/480/tree-green-teal.jpg": [320, 480], "images/matador.jpg": [1600, 1032], "images/1200/matador.jpg": [1200, 774], "images/480/matador.jpg": [480, 310], "images/water-stone-gradient.jpg": [1037, 1600], "images/1200/water-stone-gradient.jpg": [778, 1200], "images/480/water-stone-gradient.jpg": [311, 480], "images/sparkle.jpg": [1018, 1600], "images/1200/sparkle.jpg": [764, 1200], "images/480/sparkle.jpg": [305, 480], "images/seeing-through-trees.jpg": [1032, 1600], "images/1200/seeing-through-trees.jpg": [774, 1200], "images/480/seeing-through-trees.jpg": [310, 480], "images/rainbowburn.jpg": [1600, 1036], "images/1200/rainbowburn.jpg": [1200, 777], "images/480/rainbowburn.jpg": [480, 311], "images/flowers-up.jpg": [1600, 1037], "images/1200/flowers-up.jpg": [1200, 778], "images/480/flowers-up.jpg": [480, 311], "images/foliage.jpg": [1024, 1600], "images/1200/foliage.jpg": [768, 1200], "images/480/foliage.jpg": [307, 480], "images/flowers-4.jpg": [1600, 1041], "images/1200/flowers-4.jpg": [1200, 781], "images/480/flowers-4.jpg": [480, 312], "images/dark-water.jpg": [1032, 1600], "images/1200/dark-water.jpg": [774, 1200], "images/480/dark-water.jpg": [310, 480], "images/blue-water.jpg": [1036, 1600], "images/1200/blue-water.jpg": [777, 1200], "images/480/blue-water.jpg": [311, 480], "images/island-at-sunset.jpg": [1319, 847], "images/1200/island-at-sunset.jpg": [1200, 771], "images/480/island-at-sunset.jpg": [480, 308], "images/birdie.jpg": [1379, 892], "images/1200/birdie.jpg": [1200, 776], "images/480/birdie.jpg": [480, 310], "images/tram.jpg": [894, 1380], "images/1200/tram.jpg": [777, 1200], "images/480/tram.jpg": [311, 480], "images/rhode-island.jpg": [888, 1376], "images/1200/rhode-island.jpg": [774, 1200], "images/480/rhode-island.jpg": [310, 480], "images/interior.jpg": [1397, 1075], "images/1200/interior.jpg": [1200, 923], "images/480/interior.jpg": [480, 369], "images/seeing-through-trees-print.jpg": [1082, 1400], "images/1200/seeing-through-trees-print.jpg": [927, 1200], "images/480/seeing-through-trees-print.jpg": [371, 480], "images/i-dont-remember.jpg": [1077, 1400], "images/1200/i-dont-remember.jpg": [923, 1200], "images/480/i-dont-remember.jpg": [369, 480], "images/bozcada.jpg": [1397, 1082], "images/1200/bozcada.jpg": [1200, 929], "images/480/bozcada.jpg": [480, 372], "images/dark-water-contour.jpg": [846, 1275], "images/1200/dark-water-contour.jpg": [796, 1200], "images/480/dark-water-contour.jpg": [318, 480], "images/dark-water-violet.jpg": [891, 1396], "images/1200/dark-water-violet.jpg": [766, 1200], "images/480/dark-water-violet.jpg": [306, 480], "images/tram-violet.jpg": [786, 1239], "images/1200/tram-violet.jpg": [761, 1200], "images/480/tram-violet.jpg": [305, 480], "images/flight-path.jpg": [1317, 833], "images/1200/flight-path.jpg": [1200, 759], "images/480/flight-path.jpg": [480, 304], "images/flight-path-pixels.jpg": [1398, 890], "images/1200/flight-path-pixels.jpg": [1200, 764], "images/480/flight-path-pixels.jpg": [480, 306], "images/another-bridge.jpg": [890, 1400], "images/1200/another-bridge.jpg": [763, 1200], "images/480/another-bridge.jpg": [305, 480], "images/another-bridge-red.jpg": [891, 1400], "images/1200/another-bridge-red.jpg": [764, 1200], "images/480/another-bridge-red.jpg": [305, 480], "images/lanterns.jpg": [891, 1400], "images/1200/lanterns.jpg": [764, 1200], "images/480/lanterns.jpg": [305, 480], "images/cat.jpg": [891, 1387], "images/1200/cat.jpg": [771, 1200], "images/480/cat.jpg": [308, 480], "images/orchid.jpg": [1400, 891], "images/1200/orchid.jpg": [1200, 764], "images/480/orchid.jpg": [480, 305], "images/turkish-street.jpg": [891, 1400], "images/1200/turkish-street.jpg": [764, 1200], "images/480/turkish-street.jpg": [305, 480], "images/misty-trees.jpg": [891, 1399], "images/1200/misty-trees.jpg": [764, 1200], "images/480/misty-trees.jpg": [306, 480], "images/lanterns-color.jpg": [891, 1400], "images/1200/lanterns-color.jpg": [764, 1200], "images/480/lanterns-color.jpg": [305, 480], "images/in-motion.jpg": [1400, 891], "images/1200/in-motion.jpg": [1200, 764], "images/480/in-motion.jpg": [480, 305], "images/wavy-lights.jpg": [1600, 998], "images/1200/wavy-lights.jpg": [1200, 748], "images/480/wavy-lights.jpg": [480, 299], "images/railings.jpg": [1400, 902], "images/1200/railings.jpg": [1200, 773], "images/480/railings.jpg": [480, 309] };
/* /image sizes */
