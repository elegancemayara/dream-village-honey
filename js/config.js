/* Dream Village Honey — editable prototype configuration.
   Everything a non-developer may need to change lives here. */
window.DVH = window.DVH || {};

DVH.config = {
  /* Drop the delivered asset pack into  assets/pack/  (same folder names as
     ASSET-MANIFEST.csv). Any slot whose file is found is used automatically;
     otherwise the page falls back to the code-rendered honeycomb or hides the slot. */
  assetRoot: 'assets/pack/',

  /* Bee cut-outs (03-bee-assets/bee-v2-*). Adjust names to match the manifest.
     Bees only appear when at least one of these files loads. */
  beePoses: [
    '03-bee-assets/bee-v2-01.webp',
    '03-bee-assets/bee-v2-02.webp',
    '03-bee-assets/bee-v2-03.webp',
    '03-bee-assets/bee-v2-04.webp'
  ],

  /* v0.9: wide ('breed', 21:9) photos for ultrawide screens. Numbers match the breedbeeld package
     (site-lab/breedbeeld/BREEDBEELD-PROMPTS.md). Fill one in as
       '20': { src: 'assets/img/wide/20-jar-breed.webp', a: 2560 / 1097 }
     and screens wider than 2:1 show it; laptops, tablets and phones keep the normal photo.
     The comb dive (02-06) switches only when all five are filled in; the zoom geometry is converted automatically. */
  wide: {
    '01': { src: 'assets/img/wide/01-hero-breed.webp', a: 5043 / 2162 },
    '02': { src: 'assets/img/wide/02-duik-1-imker-breed.webp', a: 4396 / 1884 },
    '03': { src: 'assets/img/wide/03-duik-2-bij-breed.webp', a: 4392 / 1882 },
    '04': { src: 'assets/img/wide/04-duik-3-cellen-breed.webp', a: 4392 / 1882 },
    '05': { src: 'assets/img/wide/05-duik-4-een-cel-breed.webp', a: 4392 / 1882 },
    '06': { src: 'assets/img/wide/06-duik-5-in-de-honing-breed.webp', a: 4392 / 1882 },
    '07': { src: 'assets/img/wide/07-bos-onthulling-breed.webp', a: 3152 / 1351 },
    '08': { src: 'assets/img/wide/08-bos-verhaal-breed.webp', a: 3152 / 1351 },
    '09': { src: 'assets/img/wide/09-reis-01-timber-breed.webp', a: 5040 / 2160 },
    '10': { src: 'assets/img/wide/10-reis-02-shaping-breed.webp', a: 4392 / 1882 },
    '11': { src: 'assets/img/wide/11-reis-03-build-breed.webp', a: 5040 / 2160 },
    '12': { src: 'assets/img/wide/12-reis-04-hive-breed.webp', a: 5040 / 2160 },
    '13': { src: 'assets/img/wide/13-reis-05-into-the-forest-breed.webp', a: 5040 / 2160 },
    '14': { src: 'assets/img/wide/14-reis-06-way-in-breed.webp', a: 5040 / 2160 },
    '15': { src: 'assets/img/wide/15-reis-07-inside-breed.webp', a: 5040 / 2160 },
    '16': { src: 'assets/img/wide/16-reis-08-comb-breed.webp', a: 5040 / 2160 },
    '17': { src: 'assets/img/wide/17-reis-09-honey-breed.webp', a: 5040 / 2160 },
    '18': { src: 'assets/img/wide/18-reis-10-harvest-breed.webp', a: 3152 / 1351 },
    '19': { src: 'assets/img/wide/19-reis-11-cut-breed.webp', a: 3150 / 1350 },
    '20': { src: 'assets/img/wide/20-reis-12-jar-breed.webp', a: 3152 / 1351 },
    '21': { src: 'assets/img/wide/21-purpose-kasten-breed.webp', a: 3152 / 1351 },
    '22': { src: 'assets/img/wide/22-slot-bij-bloem-breed.webp', a: 2625 / 1125 }
  },

  /* PROTOTYPE product data — not real. Leave price/size null until confirmed;
     the page then shows "To be confirmed" and never invents a figure. */
  product: {
    id: 'zongo-forest-honey',
    name: 'Zongo Forest Honey',
    size: null,          // e.g. '250 g'  (net quantity, once confirmed)
    price: null,         // e.g. 18.5     (number, once confirmed)
    currency: null       // e.g. 'GBP'
  }
};
