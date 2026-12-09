// 50 grocery products (real brands, bazaar jaise MRP). Chalao:
//   node --env-file=.env src/scripts/seedGrocery.js            -> add karta hai (jo pehle se hai use chhod deta hai)
//   node --env-file=.env src/scripts/seedGrocery.js --destroy   -> sirf ye 50 products hatata hai
//
// Price/MRP: Dec 2026 ke aas-paas ka andaaza hai (shehar/store ke hisaab se thoda alag hota hai).
// Images: simple tile images lagi hain (offline bhi dikhti hain). Admin > Products > Edit mein asli photo se badal do.
import mongoose from "mongoose";

// [title, brand, MRP, discount%, stock, pack size, tags]
const P = [
  [
    "Aashirvaad Shudh Chakki Whole Wheat Atta 5 kg",
    "Aashirvaad",
    290,
    8,
    120,
    "5 kg",
    "atta,staples",
  ],
  [
    "Pillsbury Chakki Fresh Atta 5 kg",
    "Pillsbury",
    270,
    6,
    90,
    "5 kg",
    "atta,staples",
  ],
  [
    "India Gate Basmati Rice Classic 5 kg",
    "India Gate",
    725,
    10,
    70,
    "5 kg",
    "rice,staples",
  ],
  [
    "Daawat Rozana Super Basmati Rice 5 kg",
    "Daawat",
    520,
    8,
    80,
    "5 kg",
    "rice,staples",
  ],
  [
    "Fortune Sunlite Refined Sunflower Oil 1 L",
    "Fortune",
    150,
    5,
    150,
    "1 L",
    "oil,staples",
  ],
  [
    "Fortune Kachi Ghani Mustard Oil 1 L",
    "Fortune",
    190,
    5,
    110,
    "1 L",
    "oil,staples",
  ],
  [
    "Saffola Gold Refined Edible Oil 1 L",
    "Saffola",
    195,
    6,
    100,
    "1 L",
    "oil,staples",
  ],
  ["Tata Salt Iodised 1 kg", "Tata", 28, 0, 300, "1 kg", "salt,staples"],
  [
    "Tata Sampann Unpolished Toor Dal 1 kg",
    "Tata Sampann",
    185,
    7,
    120,
    "1 kg",
    "dal,staples",
  ],
  [
    "Tata Sampann Moong Dal Split 500 g",
    "Tata Sampann",
    90,
    5,
    110,
    "500 g",
    "dal,staples",
  ],
  [
    "Tata Sampann Chana Dal 1 kg",
    "Tata Sampann",
    140,
    6,
    100,
    "1 kg",
    "dal,staples",
  ],
  [
    "Tata Sampann Rajma Chitra 500 g",
    "Tata Sampann",
    95,
    5,
    90,
    "500 g",
    "dal,staples",
  ],
  [
    "Madhur Pure & Hygienic Sugar 1 kg",
    "Madhur",
    55,
    0,
    250,
    "1 kg",
    "sugar,staples",
  ],
  ["Amul Pure Ghee 1 L", "Amul", 650, 7, 60, "1 L", "ghee,dairy"],
  [
    "Amul Butter Pasteurised 500 g",
    "Amul",
    285,
    4,
    80,
    "500 g",
    "butter,dairy",
  ],
  ["Amul Taaza Toned Milk 1 L", "Amul", 56, 0, 200, "1 L", "milk,dairy"],
  [
    "Amul Processed Cheese Slices 200 g",
    "Amul",
    130,
    5,
    90,
    "200 g",
    "cheese,dairy",
  ],
  [
    "Mother Dairy Classic Dahi Cup 400 g",
    "Mother Dairy",
    45,
    0,
    120,
    "400 g",
    "dahi,dairy",
  ],
  [
    "Britannia Marie Gold Biscuits 250 g",
    "Britannia",
    40,
    0,
    200,
    "250 g",
    "biscuits,snacks",
  ],
  [
    "Parle-G Original Gluco Biscuits 800 g",
    "Parle",
    85,
    0,
    220,
    "800 g",
    "biscuits,snacks",
  ],
  [
    "Sunfeast Dark Fantasy Choco Fills 300 g",
    "Sunfeast",
    150,
    10,
    80,
    "300 g",
    "biscuits,snacks",
  ],
  [
    "Maggi 2-Minute Masala Noodles 12 Pack (840 g)",
    "Maggi",
    168,
    5,
    130,
    "840 g",
    "noodles,instant",
  ],
  [
    "Kellogg's Corn Flakes Original 875 g",
    "Kellogg's",
    390,
    12,
    60,
    "875 g",
    "breakfast,cereal",
  ],
  ["Quaker Oats 1 kg", "Quaker", 200, 10, 90, "1 kg", "breakfast,oats"],
  [
    "Saffola Oats Classic 1 kg",
    "Saffola",
    180,
    10,
    85,
    "1 kg",
    "breakfast,oats",
  ],
  ["MTR Rava Idli Mix 500 g", "MTR", 130, 5, 70, "500 g", "breakfast,instant"],
  [
    "Nescafe Classic Instant Coffee 100 g",
    "Nescafe",
    370,
    8,
    75,
    "100 g",
    "coffee,beverages",
  ],
  ["Bru Instant Coffee 100 g", "Bru", 285, 8, 70, "100 g", "coffee,beverages"],
  ["Tata Tea Gold 500 g", "Tata Tea", 290, 6, 90, "500 g", "tea,beverages"],
  [
    "Brooke Bond Red Label Tea 500 g",
    "Brooke Bond",
    235,
    6,
    100,
    "500 g",
    "tea,beverages",
  ],
  [
    "Bournvita Health Drink Jar 500 g",
    "Cadbury",
    250,
    8,
    75,
    "500 g",
    "health-drink,beverages",
  ],
  [
    "Horlicks Classic Malt Jar 500 g",
    "Horlicks",
    295,
    8,
    70,
    "500 g",
    "health-drink,beverages",
  ],
  [
    "Real Fruit Power Mixed Fruit Juice 1 L",
    "Real",
    120,
    8,
    100,
    "1 L",
    "juice,beverages",
  ],
  [
    "Tropicana Orange Delight Juice 1 L",
    "Tropicana",
    125,
    8,
    95,
    "1 L",
    "juice,beverages",
  ],
  [
    "Coca-Cola Soft Drink 2.25 L",
    "Coca-Cola",
    95,
    5,
    140,
    "2.25 L",
    "cold-drink,beverages",
  ],
  [
    "Pepsi Soft Drink 2.25 L",
    "Pepsi",
    95,
    5,
    140,
    "2.25 L",
    "cold-drink,beverages",
  ],
  [
    "Bisleri Mineral Water 1 L",
    "Bisleri",
    20,
    0,
    400,
    "1 L",
    "water,beverages",
  ],
  [
    "Kissan Fresh Tomato Ketchup 950 g",
    "Kissan",
    165,
    10,
    100,
    "950 g",
    "sauce,condiments",
  ],
  [
    "Kissan Mixed Fruit Jam 500 g",
    "Kissan",
    170,
    10,
    80,
    "500 g",
    "jam,spreads",
  ],
  [
    "Nutella Hazelnut Chocolate Spread 350 g",
    "Nutella",
    395,
    8,
    55,
    "350 g",
    "spread,chocolate",
  ],
  ["Dabur Honey 500 g", "Dabur", 250, 10, 85, "500 g", "honey,spreads"],
  [
    "Everest Garam Masala 100 g",
    "Everest",
    90,
    5,
    130,
    "100 g",
    "masala,spices",
  ],
  [
    "Everest Turmeric Powder (Haldi) 200 g",
    "Everest",
    70,
    5,
    140,
    "200 g",
    "masala,spices",
  ],
  [
    "Everest Kitchen King Masala 100 g",
    "Everest",
    85,
    5,
    110,
    "100 g",
    "masala,spices",
  ],
  [
    "MDH Deggi Mirch Chilli Powder 100 g",
    "MDH",
    95,
    5,
    110,
    "100 g",
    "masala,spices",
  ],
  ["MDH Chana Masala 100 g", "MDH", 90, 5, 100, "100 g", "masala,spices"],
  [
    "Haldiram's Aloo Bhujia 400 g",
    "Haldiram's",
    150,
    8,
    90,
    "400 g",
    "namkeen,snacks",
  ],
  [
    "Lay's India's Magic Masala Chips 52 g",
    "Lay's",
    20,
    0,
    300,
    "52 g",
    "chips,snacks",
  ],
  ["Kurkure Masala Munch 82 g", "Kurkure", 20, 0, 300, "82 g", "chips,snacks"],
  [
    "Cadbury Dairy Milk Silk Chocolate 150 g",
    "Cadbury",
    180,
    8,
    100,
    "150 g",
    "chocolate,snacks",
  ],
];

// Internet ya kisi bahari site par nirbhar nahi: image seedhi data (SVG) ke roop mein product mein hi rehti hai, isliye hamesha dikhti hai.
// Asli photo lagane ke liye Admin > Products > Edit.
const COLORS = [
  "#4f46e5",
  "#0ea5e9",
  "#16a34a",
  "#f59e0b",
  "#e11d48",
  "#9333ea",
  "#0d9488",
  "#ea580c",
];
const esc = (t) =>
  t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&apos;");
const wrap = (t, n = 16) => {
  const out = [];
  let line = "";
  for (const w of t.split(" ")) {
    if ((line + " " + w).trim().length > n) {
      out.push(line.trim());
      line = w;
    } else line += " " + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 4);
};
const placeholder = (title, brand, i) => {
  const c = COLORS[i % COLORS.length];
  const lines = wrap(title.replace(brand, "").trim() || title);
  const text = lines
    .map(
      (l, k) =>
        `<text x='300' y='${340 + k * 40}' font-size='30' font-weight='600' text-anchor='middle' fill='#1e293b'>${esc(l)}</text>`,
    )
    .join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600' font-family='Arial,sans-serif'><rect width='600' height='600' fill='#f8fafc'/><rect x='60' y='60' width='480' height='480' rx='40' fill='white' stroke='#e2e8f0' stroke-width='4'/><rect x='60' y='60' width='480' height='150' rx='40' fill='${c}'/><rect x='60' y='150' width='480' height='60' fill='${c}'/><text x='300' y='160' font-size='46' font-weight='800' text-anchor='middle' fill='white'>${esc(brand)}</text>${text}</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};

const docs = P.map(
  ([title, brand, price, discountPercentage, stock, pack, tags], i) => ({
    title,
    brand,
    category: "grocery",
    price,
    discountPercentage,
    stock,
    thumbnail: placeholder(title, brand, i),
    images: [placeholder(title, brand, i)],
    description: `${title}. Pack size: ${pack}. Taaza aur original ${brand} product, ShopMart par sahi daam mein.`,
    tags: [...tags.split(","), "grocery"],
    specs: [
      { label: "Brand", value: brand },
      { label: "Pack size", value: pack },
      { label: "Category", value: "Grocery" },
    ],
  }),
);

if (docs.length !== 50 || new Set(docs.map((d) => d.title)).size !== 50)
  throw new Error("Data mein gadbad: 50 alag products chahiye");

const uri =
  process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
if (!uri) {
  console.error(
    "MONGO_URI .env mein nahi mila. Apne .env mein jo naam hai wahi yahan (seedGrocery.js, `const uri`) likho.",
  );
  process.exit(1);
}

await mongoose.connect(uri);
let Product = mongoose.models.Product;
if (!Product) {
  await import("../models/Product.js"); // aapka Product model register ho jayega
  Product = mongoose.models.Product;
}
if (!Product) {
  console.error(
    "Product model nahi mila. `../models/Product.js` ka path apne project ke hisaab se theek karo.",
  );
  process.exit(1);
}

if (process.argv.includes("--destroy")) {
  const r = await Product.deleteMany({
    title: { $in: docs.map((d) => d.title) },
  });
  console.log(`${r.deletedCount} grocery products hata diye`);
} else {
  let added = 0;
  for (const d of docs) {
    const old = await Product.findOne({ title: d.title }).select("thumbnail");
    if (old) {
      // Pehle wali placehold.co image (jo dikhti nahi thi) ko nayi se badlo
      if (String(old.thumbnail || "").includes("placehold.co"))
        await Product.updateOne(
          { _id: old._id },
          { $set: { thumbnail: d.thumbnail, images: d.images } },
        );
      continue;
    }
    await Product.create(d);
    added++;
  }
  console.log(
    `${added} naye grocery products add hue (${docs.length - added} pehle se the)`,
  );
}
await mongoose.disconnect();
