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
    edition   number of copies (leave "" for an open, unsigned run; use "?" to leave the Edition row off until the edition is confirmed)
    paper     paper stock
    year      year printed
    price     unframed price, shown as written, e.g. "$45"
    framed    framed price, or "" if not offered framed
    status    "available", "sold-out" or "preorder" (for sale before the run is printed)
    image     photo of the print, e.g. "images/bpc-001.jpg" (leave "" to show an ink sketch)
    detail    optional close-up (not shown on the site for now), e.g. "images/bpc-001-detail.jpg"
    photo     optional second view on the print's page, e.g. a framed photo: "images/photos/bpc-001.jpg"
    layers    optional, one image per ink in print order (ink color on transparent), for Layers and Ink by ink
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
  'Yellow':           '#ffe800'
};

/* Inks shown in the picker on the Riso printing page. */
/* Email signup: the free Mailchimp audience "Backyard Press Club" (single opt-in, so no
   confirmation email). Address from Audience → Signup forms → Embedded form; "" shows "coming soon". */
window.BPC_SIGNUP_FORM = 'https://github.us19.list-manage.com/subscribe/post?u=09948760c456d0d89e0197565&id=e2750c99cb';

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
  { no: 'BPC–005', title: 'Matador', type: 'Print', inks: ['Scarlet', 'Purple', 'Black'], size: '15 × 10.5 in', frame: '11 × 17 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '$120', status: 'available',
    image: 'images/matador.jpg', layers: ['images/layers/matador-1.webp', 'images/layers/matador-2.webp', 'images/layers/matador-3.webp'], photo: 'images/photos/matador.jpg', detail: 'images/matador-detail.jpg', buy: 'https://buy.stripe.com/cNi6oHaU26SifbXcmb4Rq08', buyFramed: 'https://buy.stripe.com/28E5kDfai90qe7T0Dt4Rq0B',
    about: 'A bullfight, from an old family photo that was last printed in 2003. We left in the seams from the old scan.' },
  { no: 'BPC–006', title: 'Water Stone Gradient', type: 'Postcard', inks: ['Fluorescent Pink', 'Black', 'Blue', 'Sunflower'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/water-stone-gradient.jpg', layers: ['images/layers/water-stone-gradient-1.webp', 'images/layers/water-stone-gradient-2.webp', 'images/layers/water-stone-gradient-3.webp', 'images/layers/water-stone-gradient-4.webp'], detail: '', buy: 'https://buy.stripe.com/7sY28rd2a1xY8Nzbi74Rq0p', about: 'A narrow cove between two cliffs. The water goes from dark blue to pale green over the rocks.' },
  { no: 'BPC–007', title: 'Sparkle', type: 'Postcard', inks: ['Aqua', 'Blue'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/sparkle.jpg', layers: ['images/layers/sparkle-1.webp', 'images/layers/sparkle-2.webp'], layersFrom: 'scan', detail: '', buy: 'https://buy.stripe.com/3cI8wP8LUdgG5Bn4TJ4Rq0q', about: 'Sun on dark water. The bright spots are bare paper.' },
  { no: 'BPC–008', title: 'Seeing Through Trees', type: 'Postcard', inks: ['Sunflower', 'Fluorescent Pink', 'Blue', 'Black'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/seeing-through-trees.jpg', layers: ['images/layers/seeing-through-trees-1.webp', 'images/layers/seeing-through-trees-2.webp', 'images/layers/seeing-through-trees-3.webp', 'images/layers/seeing-through-trees-4.webp'], detail: '', buy: 'https://buy.stripe.com/5kQdR91js7Wm6Frfyn4Rq0r', about: 'A lake at dusk through a gap in the pines. The film camera’s date stamp is still in the corner.' },
  { no: 'BPC–009', title: 'Rainbowburn', type: 'Postcard', inks: ['Aqua', 'Scarlet', 'Sunflower', 'Violet'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/rainbowburn.jpg', layers: ['images/layers/rainbowburn-1.webp', 'images/layers/rainbowburn-2.webp', 'images/layers/rainbowburn-3.webp', 'images/layers/rainbowburn-4.webp'], detail: '', buy: 'https://buy.stripe.com/fZudR93rAgsSe7T99Z4Rq0s', about: 'The Golden Gate Bridge from across the bay, with an orange and pink light leak down one side.' },
  { no: 'BPC–010', title: 'Flowers Up', type: 'Postcard', inks: ['Fluorescent Pink', 'Black', 'Blue', 'Sunflower'], size: '6 × 4 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/flowers-up.jpg', layers: ['images/layers/flowers-up-1.webp', 'images/layers/flowers-up-2.webp', 'images/layers/flowers-up-3.webp', 'images/layers/flowers-up-4.webp'], detail: '', buy: 'https://buy.stripe.com/28EaEXaU27Wmgg1gCr4Rq0t', about: 'Looking straight up into a tree in bloom.' },
  { no: 'BPC–011', title: 'Foliage', type: 'Print', inks: ['Scarlet', 'Purple'], size: '8 × 10 in', frame: '8 × 10 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'preorder',
    image: 'images/foliage.jpg', layers: ['images/layers/foliage-1.webp', 'images/layers/foliage-2.webp'], detail: '', buy: 'https://buy.stripe.com/3cIfZhe6e2C23tfeuj4Rq0w', about: 'Fallen petals, from a 2019 photo. Purple printed over Scarlet. The image is 6 × 9 in with a white border.' },
  { no: 'BPC–012', title: 'Flowers 4', type: 'Print', inks: ['Aqua', 'Scarlet', 'Sunflower', 'Violet'], size: '10 × 8 in', frame: '8 × 10 in', pages: '', edition: '50', paper: 'Speckletone, 80 lb', year: '2026', price: '$28', framed: '', status: 'preorder',
    image: 'images/flowers-4.jpg', layers: ['images/layers/flowers-4-1.webp', 'images/layers/flowers-4-2.webp', 'images/layers/flowers-4-3.webp', 'images/layers/flowers-4-4.webp'], detail: '', buy: 'https://buy.stripe.com/eVq3cv9PY90q6Frfyn4Rq0x', about: 'White flowers over red, violet and blue. The image is 9 × 6 in with a white border.' },
  { no: 'BPC–013', title: 'Dark Water', type: 'Postcard', inks: ['Sunflower', 'Fluorescent Pink', 'Blue', 'Black'], size: '4 × 6 in', frame: '4 × 6 in', pages: '', edition: '', paper: 'Speckletone, 80 lb', year: '2026', price: '$5', framed: '', status: 'available',
    image: 'images/dark-water.jpg', layers: ['images/layers/dark-water-1.webp', 'images/layers/dark-water-2.webp', 'images/layers/dark-water-3.webp', 'images/layers/dark-water-4.webp'], detail: '', buy: 'https://buy.stripe.com/aFadR9e6ea4u8Nz71R4Rq0u', about: 'Water in the evening, almost black, with a little light on the ripples.' },
  { no: 'BPC–014', title: 'Blue Water', type: 'Print', inks: ['Aqua', 'Cornflower', 'Kelly Green'], size: '11 × 17 in', frame: '11 × 17 in', pages: '', edition: '25', paper: 'Speckletone, 80 lb', year: '2026', price: '$45', framed: '', status: 'preorder',
    image: 'images/blue-water.jpg', layers: ['images/layers/blue-water-1.webp', 'images/layers/blue-water-2.webp', 'images/layers/blue-water-3.webp'], detail: '', buy: 'https://buy.stripe.com/dRm6oHgem1xYgg11Hx4Rq0h', about: 'Light on the bottom of a swimming pool.' },
  // PLACEHOLDER (Nov 29, Jon: "put in placeholders for now"): the second Green Water edition. The picture (a copy of the first edition's scan) and layers are
  // the first edition's, the size is the sheet it was printed on, and there is no Stripe link yet. Replace image, size
  // and about, then add buy, once it is photographed and measured.
  { no: 'BPC–015', title: 'Green Water, second edition', type: 'Print', inks: ['Sunflower', 'Light Lime', 'Kelly Green', 'Blue'], size: '12 × 18 in', frame: '12 × 18 in', pages: '', edition: '20', paper: 'Speckletone, 80 lb', year: '2026', price: '$60', framed: '', status: 'available',
    image: 'images/green-water-second-edition.jpg', layers: ['images/layers/green-water-1.webp', 'images/layers/green-water-2.webp', 'images/layers/green-water-3.webp', 'images/layers/green-water-4.webp'], detail: '', buy: '',
    about: 'The second edition of Green Water, printed on a larger sheet. Photo and details to come.' }
];

/* Shop order (Nov 29, Jon: "put the best pieces first"): catalog numbers, best first.
   The Shop shows works in this order; anything not listed follows, newest first.
   Sold-out works still move to the end. To reorder, move the numbers around. */
window.BPC_SHOP_ORDER = [
  'BPC–001', // Green Water
  'BPC–015', // Green Water, second edition (placeholder listing)
  'BPC–002', // Tree Composition, Sunflower and Bright Red (first run sold out at the fair)
  'BPC–005', // Matador
  'BPC–014', // Blue Water
  'BPC–003', // Tree Composition, Purple and Fluorescent Pink
  'BPC–012', // Flowers 4
  'BPC–004', // Tree Composition, Kelly Green and Teal
  'BPC–011', // Foliage
  'BPC–010', // Flowers Up (postcards from here)
  'BPC–006', // Water Stone Gradient
  'BPC–013', // Dark Water
  'BPC–007', // Sparkle
  'BPC–008', // Seeing Through Trees
  'BPC–009'  // Rainbowburn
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
window.BPC_IMAGE_SIZES = { "images/green-water.jpg": [1039, 1600], "images/1200/green-water.jpg": [779, 1200], "images/480/green-water.jpg": [312, 480], "images/tree-sunflower-red.jpg": [1065, 1600], "images/1200/tree-sunflower-red.jpg": [799, 1200], "images/480/tree-sunflower-red.jpg": [320, 480], "images/tree-purple-pink.jpg": [1066, 1600], "images/1200/tree-purple-pink.jpg": [800, 1200], "images/480/tree-purple-pink.jpg": [320, 480], "images/tree-green-teal.jpg": [1065, 1600], "images/1200/tree-green-teal.jpg": [799, 1200], "images/480/tree-green-teal.jpg": [320, 480], "images/matador.jpg": [1600, 1032], "images/1200/matador.jpg": [1200, 774], "images/480/matador.jpg": [480, 310], "images/water-stone-gradient.jpg": [1037, 1600], "images/1200/water-stone-gradient.jpg": [778, 1200], "images/480/water-stone-gradient.jpg": [311, 480], "images/sparkle.jpg": [1018, 1600], "images/1200/sparkle.jpg": [764, 1200], "images/480/sparkle.jpg": [305, 480], "images/seeing-through-trees.jpg": [1032, 1600], "images/1200/seeing-through-trees.jpg": [774, 1200], "images/480/seeing-through-trees.jpg": [310, 480], "images/rainbowburn.jpg": [1600, 1036], "images/1200/rainbowburn.jpg": [1200, 777], "images/480/rainbowburn.jpg": [480, 311], "images/flowers-up.jpg": [1600, 1037], "images/1200/flowers-up.jpg": [1200, 778], "images/480/flowers-up.jpg": [480, 311], "images/foliage.jpg": [1024, 1600], "images/1200/foliage.jpg": [768, 1200], "images/480/foliage.jpg": [307, 480], "images/flowers-4.jpg": [1600, 1041], "images/1200/flowers-4.jpg": [1200, 781], "images/480/flowers-4.jpg": [480, 312], "images/dark-water.jpg": [1032, 1600], "images/1200/dark-water.jpg": [774, 1200], "images/480/dark-water.jpg": [310, 480], "images/blue-water.jpg": [1036, 1600], "images/1200/blue-water.jpg": [777, 1200], "images/480/blue-water.jpg": [311, 480], "images/green-water-second-edition.jpg": [1039, 1600], "images/1200/green-water-second-edition.jpg": [779, 1200], "images/480/green-water-second-edition.jpg": [312, 480] };
/* /image sizes */
