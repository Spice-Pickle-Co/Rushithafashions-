// Sample catalogue — replace with your API / real product photos.
// Demo photos in /products/demo are recoloured from two real saree shots; swap for real photos per product.
export const CRAFTS = ['Banarasi', 'Kanjivaram', 'Kalamkari', 'Bandhani', 'Paithani', 'Ikat', 'Chikankari', 'Jamdani', 'Pochampally', 'Organza'];
export const OCCASIONS = ['Wedding', 'Festive', 'Party', 'Office', 'Daily Wear'];
export const COLOURS = {
  Red: '#b3122e', Maroon: '#6d1028', Pink: '#e0607e', Green: '#1f7a4d', Blue: '#1f4fa3',
  Yellow: '#e2b123', Black: '#222', White: '#f3eee6', Golden: '#c9a043', Peach: '#f4a98a', Purple: '#6b2d8a',
};

const raw = [
  ['Rani Pink Pure Silk Banarasi Saree', 'Banarasi', 'Wedding', 'Pink', 'Golden', 'Pure Silk', 3450, 6890, 'Best Seller', 4.9, 42],
  ['Temple Border Soft Silk Kanjivaram Saree', 'Kanjivaram', 'Wedding', 'Maroon', 'Golden', 'Soft Silk', 2895, 5790, 'New', 4.8, 18],
  ['Ivory Hand-Painted Kalamkari Saree', 'Kalamkari', 'Office', 'White', 'Maroon', 'Cotton', 1250, 2495, 'Trending', 4.7, 23],
  ['Crimson Dola Silk Bandhani Saree', 'Bandhani', 'Festive', 'Red', 'Yellow', 'Dola Silk', 1650, 3295, 'Fast Selling', 4.6, 31],
  ['Peacock Green Paithani Silk Saree', 'Paithani', 'Wedding', 'Green', 'Pink', 'Silk Blend', 2650, 5300, 'Only 2 left', 5.0, 9],
  ['Royal Blue Pochampally Ikat Saree', 'Pochampally', 'Festive', 'Blue', 'Red', 'Silk Cotton', 1895, 3790, 'Trending', 4.8, 27],
  ['Blush Peach Organza Floral Saree', 'Organza', 'Party', 'Peach', 'Golden', 'Organza', 1450, 2900, 'New', 4.5, 14],
  ['Midnight Black Sequin Party Saree', 'Organza', 'Party', 'Black', 'Golden', 'Georgette', 1995, 3990, 'Best Seller', 4.7, 56],
  ['Lemon Yellow Chikankari Georgette Saree', 'Chikankari', 'Daily Wear', 'Yellow', 'White', 'Georgette', 999, 1999, 'Under 999', 4.4, 38],
  ['Wine Zari Butta Satin Silk Saree', 'Banarasi', 'Festive', 'Maroon', 'Golden', 'Satin Silk', 1550, 3545, 'Trending', 4.6, 22],
  ['Mint Jamdani Handloom Cotton Saree', 'Jamdani', 'Office', 'Green', 'White', 'Handloom Cotton', 1350, 2700, 'Handpicked', 4.8, 11],
  ['Purple Double Ikat Silk Saree', 'Ikat', 'Party', 'Purple', 'Golden', 'Silk', 2250, 4500, 'New', 4.9, 7],
  ['Coral Pink Kanjivaram Tissue Saree', 'Kanjivaram', 'Festive', 'Pink', 'Golden', 'Tissue Silk', 2450, 4900, 'Handpicked', 4.7, 19],
  ['Scarlet Bridal Banarasi Katan Saree', 'Banarasi', 'Wedding', 'Red', 'Golden', 'Katan Silk', 4250, 8500, 'Best Seller', 5.0, 64],
  ['Sky Blue Kalamkari Mul Cotton Saree', 'Kalamkari', 'Daily Wear', 'Blue', 'Peach', 'Mul Cotton', 899, 1799, 'Under 999', 4.3, 45],
  ['Golden Tissue Festive Saree', 'Paithani', 'Festive', 'Golden', 'Maroon', 'Tissue', 2150, 4300, 'Trending', 4.6, 16],
];

export const products = raw.map(([name, craft, occasion, colour, accent, fabric, price, mrp, badge, rating, reviews], i) => ({
  id: String(i + 1),
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name, craft, occasion, colour, accent, fabric, price, mrp, badge, rating, reviews,
  base: COLOURS[colour], border: COLOURS[accent],
  pattern: i % 4,
  image: `/products/demo/${i + 1}-a.jpg`,
  altImage: `/products/demo/${i + 1}-b.jpg`,
  createdAt: 100 - i,
  description: `A graceful ${fabric.toLowerCase()} ${craft} saree in ${colour.toLowerCase()} with a contrasting ${accent.toLowerCase()} border. Comes with an unstitched blouse piece (0.8 m). Saree length 5.5 m.`,
}));

// Real photographed sarees. Each colour variant has its own photo; the first is the original shot.
const photographed = [
  {
    name: 'Shikargah Banarasi Silk Saree', craft: 'Banarasi', occasion: 'Wedding', fabric: 'Banarasi Silk',
    price: 2950, mrp: 5900, badge: 'New', rating: 4.9, reviews: 12,
    description: 'A Banarasi silk saree in the classic shikargah style: peacocks, parrots, elephants and blossoms woven in antique gold zari across the body, finished with a broad jaal border. Comes with an unstitched blouse piece (0.8 m). Saree length 5.5 m.',
    variants: [
      { colour: 'Blue', label: 'Navy Blue', accent: 'Golden', image: '/products/navy-banarasi-blue.jpg' },
      { colour: 'Maroon', label: 'Wine Maroon', accent: 'Golden', image: '/products/navy-banarasi-maroon.jpg' },
      { colour: 'Green', label: 'Bottle Green', accent: 'Golden', image: '/products/navy-banarasi-green.jpg' },
      { colour: 'Purple', label: 'Royal Purple', accent: 'Golden', image: '/products/navy-banarasi-purple.jpg' },
      { colour: 'Black', label: 'Midnight Black', accent: 'Golden', image: '/products/navy-banarasi-black.jpg' },
    ],
  },
  {
    name: 'Gajraj Zari Soft Silk Saree', craft: 'Banarasi', occasion: 'Festive', fabric: 'Soft Silk',
    price: 1290, mrp: 3990, badge: 'Trending', rating: 4.7, reviews: 21,
    description: 'A soft silk saree with zari elephant (gajraj) motifs along the border, small woven buttis across the body and a contrast pallu. Finished with tassels. Comes with an unstitched blouse piece (0.8 m). Saree length 5.5 m.',
    variants: [
      { colour: 'Yellow', label: 'Mustard with Olive', accent: 'Green', image: '/products/elephant-silk-yellow.jpg' },
      { colour: 'Pink', label: 'Rani Pink with Teal', accent: 'Green', image: '/products/elephant-silk-pink.jpg' },
      { colour: 'Red', label: 'Red with Mehendi', accent: 'Golden', image: '/products/elephant-silk-red.jpg' },
      { colour: 'Blue', label: 'Blue with Mustard', accent: 'Golden', image: '/products/elephant-silk-blue.jpg' },
      { colour: 'Green', label: 'Parrot Green with Wine', accent: 'Maroon', image: '/products/elephant-silk-green.jpg' },
    ],
  },
].map((x, i) => {
  const v = x.variants[0];
  return {
    ...x, id: `p${i + 1}`, slug: x.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    colour: v.colour, accent: v.accent, image: v.image, altImage: x.variants[1]?.image,
    base: COLOURS[v.colour], border: COLOURS[v.accent], pattern: 0, createdAt: 200 - i,
  };
});
products.unshift(...photographed);

/** Product as seen in one colour variant (falls back to the product itself). */
export const withVariant = (p, colour) => {
  const v = p?.variants?.find((x) => x.colour === colour);
  return v ? { ...p, colour: v.colour, colourLabel: v.label, accent: v.accent, image: v.image, altImage: undefined, base: COLOURS[v.colour], border: COLOURS[v.accent] } : p;
};
/** Colours a product is available in. */
export const coloursOf = (p) => (p.variants ? p.variants.map((v) => v.colour) : [p.colour]);

export const discount = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100);
export const inr = (n) => '₹' + n.toLocaleString('en-IN');
