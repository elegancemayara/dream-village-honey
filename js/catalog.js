/* Dream Village Honey — product catalogue (shop, product page and bag).
   PLACEHOLDERS: the range, sizes and prices below are examples until Dream Village
   confirms them. While samplePrices is true, every price carries a small
   "Sample price" tag on the site. Set it to false once the real figures are in. */
window.DVH = window.DVH || {};

DVH.catalog = {
  currency: 'EUR',
  locale: 'en-IE',
  samplePrices: true,

  /* collections on the shop page, in this order */
  groups: [
    { id: 'honey', title: 'Honey', line: 'From one forest, in every form.' },
    { id: 'care', title: 'Care', line: 'Honey and beeswax, for your skin.' },
    { id: 'gifts', title: 'Gifts', line: 'A piece of the forest, to give away.' }
  ],

  products: [
    {
      id: 'forest-honey', group: 'honey',
      name: 'Zongo Forest Honey',
      short: 'the jar',
      tagline: 'Rich, floral and fruity, with a sweetness that lingers.',
      text: 'Honey from one forest in Zongo, Ghana, never blended with honey from anywhere else. Every jar carries the character of the forest: whatever was in bloom when the bees were out.',
      img: 'shop-jar', focus: '52% 55%',
      gallery: [
        { img: 'shop-jar', focus: '52% 55%', alt: 'A jar of Dream Village Honey with a linen lid on a weathered board, honeycomb and a wooden dipper beside it.' },
        { img: 'shop-dipper', focus: '50% 60%', alt: 'Honey runs from a wooden dipper into an open glass jar, white blossom behind it.' }
      ],
      variants: [
        { id: 'forest-honey-250', size: '250 g', price: 12.5 },
        { id: 'forest-honey-500', size: '500 g', price: 21.5 }
      ],
      specs: [['Origin', 'Zongo, Ghana'], ['Harvest', 'By hand'], ['Taste', 'Floral, fruity'], ['Ingredients', 'Honey']]
    },
    {
      id: 'honey-bottle', group: 'honey',
      name: 'Forest Honey Bottle',
      short: 'the bottle',
      tagline: 'The same forest honey, in a bottle that pours.',
      text: 'Our forest honey in an easy-pour bottle, for tea, yoghurt and the kitchen. Squeeze gently and it runs in a thin ribbon, without a sticky spoon.',
      img: 'shop-ribbon', focus: '50% 50%', stand: true,
      gallery: [
        { img: 'shop-ribbon', focus: '50% 50%', alt: 'A ribbon of golden honey flowing through the air, white blossom behind it.' }
      ],
      variants: [
        { id: 'honey-bottle-350', size: '350 g', price: 11.5 }
      ],
      specs: [['Origin', 'Zongo, Ghana'], ['Harvest', 'By hand'], ['Comes as', 'Pour bottle'], ['Ingredients', 'Honey']]
    },
    {
      id: 'honey-sticks', group: 'honey',
      name: 'Honey Sticks',
      short: 'the sticks',
      tagline: 'Twenty sticks of forest honey, one for every day.',
      text: 'A box of twenty sealed sticks, each holding one portion of our forest honey. For your bag, your desk or a cup of tea on the way. Snip the top and squeeze.',
      img: 'shop-droplet', focus: '40% 55%', stand: true,
      gallery: [
        { img: 'shop-droplet', focus: '40% 55%', alt: 'A drop of honey hangs from the edge of a honeycomb in warm light.' }
      ],
      variants: [
        { id: 'honey-sticks-20', size: 'Box of 20 × 10 g', price: 14.5 }
      ],
      specs: [['Origin', 'Zongo, Ghana'], ['In the box', '20 sticks'], ['Per stick', '10 g'], ['Ingredients', 'Honey']]
    },
    {
      id: 'honeycomb', group: 'honey',
      name: 'Forest Honeycomb',
      short: 'the comb',
      tagline: 'The comb just as the bees built it, cut by hand.',
      text: 'A piece of comb cut straight from its top bar, wax and all. Eat it as it is, on warm bread or with cheese, and taste the honey the way the bees left it.',
      img: 'cutcomb', sizes: [1600, 2400], focus: '55% 50%',
      gallery: [
        { img: 'cutcomb', sizes: [1600, 2400], focus: '55% 50%', alt: 'A thick piece of cut honeycomb on a dark wooden board, honey pooling around it.' }
      ],
      variants: [
        { id: 'honeycomb-200', size: '200 g', price: 16.5 }
      ],
      specs: [['Origin', 'Zongo, Ghana'], ['Harvest', 'By hand'], ['Comes as', 'Whole comb'], ['Ingredients', 'Honeycomb']]
    },
    {
      id: 'honey-soap', group: 'care',
      name: 'Forest Honey Soap',
      short: 'the soap',
      tagline: 'A mild bar made with our forest honey.',
      text: 'A gentle bar of soap made with honey from our forest. Soft on the hands, with a warm, light scent.',
      img: 'shop-blossom', focus: '45% 45%', stand: true,
      gallery: [
        { img: 'shop-blossom', focus: '45% 45%', alt: 'White blossom with golden stamens among deep green leaves in the forest.' }
      ],
      variants: [
        { id: 'honey-soap-100', size: '100 g bar', price: 8.5 }
      ],
      specs: [['Made with', 'Zongo forest honey'], ['Size', '100 g'], ['For', 'Hands and body'], ['Ingredients', 'Follows soon']]
    },
    {
      id: 'forest-box', group: 'gifts',
      name: 'The Forest Box',
      short: 'the box',
      tagline: 'A jar, a box of honey sticks and a bar of honey soap.',
      text: 'Our forest in one gift: a 250 g jar of Zongo Forest Honey, a box of twenty honey sticks and a bar of forest honey soap, packed together to give away. Or to keep.',
      img: 'shop-box', focus: '68% 50%',
      gallery: [
        { img: 'shop-box', focus: '68% 50%', alt: 'Honey runs from a wooden dipper into a jar of Dream Village Honey beside a slice of bread, a valley in the sun behind it.' }
      ],
      variants: [
        { id: 'forest-box-gift', size: 'Jar, sticks and soap', price: 34 }
      ],
      specs: [['Origin', 'Zongo, Ghana'], ['In the box', 'Jar, 20 sticks, soap'], ['Harvest', 'By hand'], ['Packed', 'As a gift']]
    }
  ]
};

/* Helpers ---------------------------------------------------------------- */
DVH.catalog.product = function (id) {
  return DVH.catalog.products.find(function (p) { return p.id === id; }) || null;
};
/* Image srcset for an image key (default widths 900/1600/3200). */
DVH.catalog.srcset = function (img, sizes) {
  var w = sizes || [900, 1600, 3200];
  return w.map(function (n) { return 'assets/img/' + img + '-' + n + '.webp ' + n + 'w'; }).join(', ');
};
DVH.catalog.src = function (img, sizes, want) {
  var w = sizes || [900, 1600, 3200], pick = w[0];
  w.forEach(function (n) { if (n <= (want || 1600)) pick = n; });
  return 'assets/img/' + img + '-' + pick + '.webp';
};
/* A bag line id -> { id, product, name, size, price, currency, img, thumb }.
   Old homepage lines ('zongo-forest-honey' / 'honey') map to the 250 g jar. */
DVH.catalog.line = function (lineId) {
  var c = DVH.catalog;
  if (lineId === 'zongo-forest-honey' || lineId === 'honey') lineId = 'forest-honey-250';
  if (lineId === 'forest-box-2x250') lineId = 'forest-box-gift';
  for (var i = 0; i < c.products.length; i++) {
    var p = c.products[i];
    for (var j = 0; j < p.variants.length; j++) {
      var v = p.variants[j];
      if (v.id === lineId) return { id: v.id, product: p.id, name: p.name, size: v.size, price: v.price, currency: c.currency, img: p.img, thumb: c.src(p.img, p.sizes, 900) };
    }
  }
  return null;
};
DVH.catalog.money = function (n) {
  if (n == null) return '';
  try { return new Intl.NumberFormat(DVH.catalog.locale, { style: 'currency', currency: DVH.catalog.currency }).format(n); }
  catch (e) { return '€' + Number(n).toFixed(2); }
};
