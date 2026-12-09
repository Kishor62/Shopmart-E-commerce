// Admin panel ke naye endpoints: stats, customers, category edit/delete, coupons, settings.
// Orders, products aur categories ka create pehle se aapke controllers mein hai, wahan kuch nahi badla.
//
// NOTE: Mujhe aapke Order/User/Product models nahi dikhe, isliye field ke naam "jo bhi ho" chalein
// aise likhe hain ($ifNull se). Neeche "ASSUMPTION" wali lines ko apne model se ek baar milao.
import mongoose from "mongoose";
import Coupon from "../models/Coupon.js";
import Settings from "../models/Settings.js";

// Model ko naam se lo (import path ka jhanjhat nahi). Request ke time tak sab register ho chuke hote hain.
const model = (name) => {
  const m = mongoose.models[name];
  if (!m) {
    const e = new Error(
      `Model "${name}" nahi mila. adminController.js mein model ka naam apne model se milao.`,
    );
    e.statusCode = 500;
    throw e;
  }
  return m;
};

// async errors ko errorHandler tak pahunchao
export const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const pageParams = (q) => {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(q.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
};

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ============================ STATS ============================
// ASSUMPTION: Order mein createdAt, status, total (ya totalAmount/totalPrice/amount),
// items (ya orderItems) hain, aur har item mein name/title, quantity/qty, product/productId.
const ORDER_TOTAL = {
  $ifNull: [
    "$total",
    {
      $ifNull: [
        "$totalAmount",
        { $ifNull: ["$totalPrice", { $ifNull: ["$amount", 0] }] },
      ],
    },
  ],
};
const ORDER_ITEMS = { $ifNull: ["$items", { $ifNull: ["$orderItems", []] }] };

export const stats = wrap(async (req, res) => {
  const Order = model("Order");
  const User = model("User");
  const Product = model("Product");

  const days = Math.min(365, Math.max(1, parseInt(req.query.days, 10) || 14));
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const notCancelled = { status: { $ne: "cancelled" } };

  const [
    totals,
    daily,
    byStatus,
    topProducts,
    topCategories,
    customers,
    products,
  ] = await Promise.all([
    Order.aggregate([
      { $match: notCancelled },
      {
        $group: {
          _id: null,
          revenue: { $sum: ORDER_TOTAL },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $match: { ...notCancelled, createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          total: { $sum: ORDER_TOTAL },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: notCancelled },
      { $addFields: { _items: ORDER_ITEMS } },
      { $unwind: "$_items" },
      {
        $group: {
          _id: {
            $ifNull: [
              "$_items.name",
              { $ifNull: ["$_items.title", "Unknown"] },
            ],
          },
          count: {
            $sum: {
              $ifNull: ["$_items.quantity", { $ifNull: ["$_items.qty", 1] }],
            },
          },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    // Category ke hisaab se bikri: order item ke product se category uthate hain
    Order.aggregate([
      { $match: notCancelled },
      { $addFields: { _items: ORDER_ITEMS } },
      { $unwind: "$_items" },
      {
        $lookup: {
          from: Product.collection.name,
          localField: "_items.product",
          foreignField: "_id",
          as: "_p",
        },
      },
      {
        $addFields: {
          _cat: {
            $ifNull: [
              "$_items.category",
              { $arrayElemAt: ["$_p.category", 0] },
            ],
          },
        },
      },
      { $match: { _cat: { $ne: null } } },
      {
        $group: {
          _id: "$_cat",
          count: {
            $sum: {
              $ifNull: ["$_items.quantity", { $ifNull: ["$_items.qty", 1] }],
            },
          },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    User.countDocuments({}),
    Product.countDocuments({}),
  ]);

  // Pichhle 12 mahine ki revenue (monthly chart)
  const monthStart = new Date();
  monthStart.setHours(0, 0, 0, 0);
  monthStart.setDate(1);
  monthStart.setMonth(monthStart.getMonth() - 11);
  const monthly = await Order.aggregate([
    { $match: { ...notCancelled, createdAt: { $gte: monthStart } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: "$createdAt",
            timezone: "Asia/Kolkata",
          },
        },
        total: { $sum: ORDER_TOTAL },
      },
    },
  ]);
  const byMonth = Object.fromEntries(monthly.map((m) => [m._id, m.total]));
  const monthlyRevenue = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(monthStart);
    d.setMonth(monthStart.getMonth() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyRevenue.push({
      date: new Intl.DateTimeFormat("en-IN", {
        month: "short",
        year: "2-digit",
      }).format(d),
      total: Math.round(byMonth[key] || 0),
    });
  }

  // Recent orders (customer ka naam ke saath). User ref ka naam `user` maana hai; na ho to bina naam ke chalega.
  let recent;
  try {
    recent = await Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("user", "name email")
      .lean();
  } catch {
    recent = await Order.find().sort({ createdAt: -1 }).limit(6).lean();
  }
  const recentOrders = recent.map(({ _id, ...o }) => ({
    ...o,
    id: String(_id),
  }));

  // Jis din order nahi hua, us din ko bhi 0 ke saath dikhao
  const byDay = Object.fromEntries(daily.map((d) => [d._id, d.total]));
  const salesByDay = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(d); // YYYY-MM-DD
    salesByDay.push({
      date: new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
      }).format(d),
      total: Math.round(byDay[key] || 0),
    });
  }

  res.json({
    success: true,
    stats: {
      revenue: Math.round(totals[0]?.revenue || 0),
      orders: totals[0]?.orders || 0,
      customers,
      products,
      salesByDay,
      ordersByStatus: Object.fromEntries(
        byStatus.map((s) => [s._id || "unknown", s.count]),
      ),
      topProducts: topProducts.map((t) => ({
        name: String(t._id),
        count: t.count,
      })),
      topCategories: topCategories.map((t) => ({
        name: String(t._id),
        count: t.count,
      })),
      monthlyRevenue,
      recentOrders,
    },
  });
});

// ============================ CUSTOMERS ============================
export const listUsers = wrap(async (req, res) => {
  const User = model("User");
  const Order = model("Order");
  const { page, limit, skip } = pageParams(req.query);

  const filter = {};
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password -passwordHash -resetOtp -otp -__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  // ASSUMPTION: Order mein user ka ref `user` naam se hai
  const counts = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) } } },
    { $group: { _id: "$user", n: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));

  res.json({
    success: true,
    users: users.map(({ _id, ...u }) => ({
      ...u,
      id: String(_id),
      ordersCount: countMap[String(_id)] || 0,
    })),
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

// ----- Single user (admin) -----
const idOf = (req) => String(req.user?._id ?? req.user?.id ?? "");

export const getUser = wrap(async (req, res) => {
  const User = model("User");
  const Order = model("Order");
  const user = await User.findById(req.params.id)
    .select("-password -passwordHash -resetOtp -otp -__v")
    .lean();
  if (!user) return fail(res, 404, "User nahi mila");
  const { _id, ...rest } = user;
  const orders = await Order.find({ user: _id })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  res.json({
    success: true,
    user: { ...rest, id: String(_id) },
    orders: orders.map(({ _id: oid, ...o }) => ({ ...o, id: String(oid) })),
  });
});

// Sirf role badal sakte hain (user <-> admin). Naam/email/password admin nahi badal sakta.
export const updateUser = wrap(async (req, res) => {
  const User = model("User");
  const role = req.body?.role;
  if (!["user", "admin"].includes(role))
    return fail(res, 400, "Role sirf user ya admin ho sakta hai");
  if (req.params.id === idOf(req) && role !== "admin")
    return fail(res, 400, "Aap khud ka admin role nahi hata sakte");
  const doc = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true },
  ).select("-password -passwordHash -resetOtp -otp -__v");
  if (!doc) return fail(res, 404, "User nahi mila");
  res.json({ success: true, user: doc });
});

export const deleteUser = wrap(async (req, res) => {
  const User = model("User");
  if (req.params.id === idOf(req))
    return fail(res, 400, "Aap khud ko delete nahi kar sakte");
  const target = await User.findById(req.params.id);
  if (!target) return fail(res, 404, "User nahi mila");
  if (
    target.role === "admin" &&
    (await User.countDocuments({ role: "admin" })) <= 1
  ) {
    return fail(res, 400, "Aakhri admin delete nahi ho sakta");
  }
  await target.deleteOne();
  res.json({ success: true });
});

// ============================ CATEGORIES (edit/delete) ============================
// Create pehle se `POST /categories` (productController.createCategory) mein hai.
// Category ko _id ya slug, dono se dhundho (frontend ki list mein kai baar sirf slug aata hai)
const findCategory = async (Category, key) => {
  const k = String(key || "").trim();
  if (/^[a-f\d]{24}$/i.test(k)) {
    const byId = await Category.findById(k);
    if (byId) return byId;
  }
  return Category.findOne({ slug: k.toLowerCase() });
};

export const updateCategory = wrap(async (req, res) => {
  const Category = model("Category");
  const Product = model("Product");
  const allowed = ["name", "slug", "image"];
  const patch = Object.fromEntries(
    Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)),
  );
  if (patch.slug) patch.slug = String(patch.slug).toLowerCase().trim();

  const doc = await findCategory(Category, req.params.id);
  if (!doc) return fail(res, 404, "Category nahi mili");

  const oldSlug = doc.slug;
  doc.set(patch);
  await doc.save();

  // Slug badla ho to is category ke products ki category bhi naye slug par le aao
  if (patch.slug && patch.slug !== oldSlug)
    await Product.updateMany(
      { category: oldSlug },
      { $set: { category: patch.slug } },
    );

  res.json({ success: true, category: doc });
});

export const deleteCategory = wrap(async (req, res) => {
  const Category = model("Category");
  const Product = model("Product");
  const doc = await findCategory(Category, req.params.id);
  if (!doc) return fail(res, 404, "Category nahi mili");
  const inUse = await Product.countDocuments({ category: doc.slug });
  if (inUse > 0)
    return fail(
      res,
      409,
      `Is category mein ${inUse} products hain. Pehle unhe doosri category mein daalo.`,
    );
  await doc.deleteOne();
  res.json({ success: true });
});

// ============================ COUPONS ============================
const COUPON_FIELDS = [
  "code",
  "type",
  "value",
  "minOrder",
  "maxDiscount",
  "usageLimit",
  "expiresAt",
  "isActive",
];

const cleanCoupon = (body = {}) => {
  const out = {};
  for (const k of COUPON_FIELDS) if (body[k] !== undefined) out[k] = body[k];
  if (out.code !== undefined) out.code = String(out.code).trim().toUpperCase();
  for (const k of ["value", "minOrder", "maxDiscount", "usageLimit"]) {
    if (out[k] === null || out[k] === "") delete out[k];
    else if (out[k] !== undefined) out[k] = Number(out[k]);
  }
  if (out.expiresAt === "") out.expiresAt = null;
  return out;
};

const couponError = (c) => {
  if (c.code !== undefined && !/^[A-Z0-9_-]{3,30}$/.test(c.code))
    return "Code 3-30 letters/numbers ka hona chahiye";
  if (c.value !== undefined && (!Number.isFinite(c.value) || c.value < 0))
    return "Value galat hai";
  if (c.type === "percent" && c.value > 100)
    return "Percent coupon 100 se zyada nahi ho sakta";
  return null;
};

export const listCoupons = wrap(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const filter = req.query.q
    ? { code: new RegExp(escapeRegex(String(req.query.q).slice(0, 30)), "i") }
    : {};
  const [coupons, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);
  res.json({
    success: true,
    coupons,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const createCoupon = wrap(async (req, res) => {
  const data = cleanCoupon(req.body);
  if (!data.code || data.value === undefined)
    return fail(res, 400, "Code aur value zaroori hain");
  const err = couponError(data);
  if (err) return fail(res, 400, err);
  if (await Coupon.exists({ code: data.code }))
    return fail(res, 409, "Ye coupon code pehle se hai");
  const coupon = await Coupon.create(data);
  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = wrap(async (req, res) => {
  const data = cleanCoupon(req.body);
  const err = couponError(data);
  if (err) return fail(res, 400, err);
  if (
    data.code &&
    (await Coupon.exists({ code: data.code, _id: { $ne: req.params.id } }))
  ) {
    return fail(res, 409, "Ye coupon code pehle se hai");
  }
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!coupon) return fail(res, 404, "Coupon nahi mila");
  res.json({ success: true, coupon });
});

export const deleteCoupon = wrap(async (req, res) => {
  const doc = await Coupon.findByIdAndDelete(req.params.id);
  if (!doc) return fail(res, 404, "Coupon nahi mila");
  res.json({ success: true });
});

// ============================ SETTINGS ============================
// DHYAN: Ye settings database mein save hoti hain. Jab tak orderService shipping/COD ke liye
// Settings padhna shuru nahi karta, free-shipping aur shipping-fee order par asar nahi karenge
// (wo abhi .env se aate hain). Store name aur support email/phone turant kaam karte hain.
const getSettings = () =>
  Settings.findOneAndUpdate(
    { key: "main" },
    { $setOnInsert: { key: "main" } },
    { upsert: true, new: true },
  );

export const getAdminSettings = wrap(async (_req, res) => {
  res.json({ success: true, settings: await getSettings() });
});

export const updateAdminSettings = wrap(async (req, res) => {
  const b = req.body || {};
  const patch = {};
  for (const k of ["storeName", "supportEmail", "supportPhone"])
    if (typeof b[k] === "string") patch[k] = b[k].trim().slice(0, 120);
  for (const k of ["freeShippingAbove", "shippingFee"]) {
    if (b[k] !== undefined) {
      const n = Number(b[k]);
      if (!Number.isFinite(n) || n < 0) return fail(res, 400, `${k} galat hai`);
      patch[k] = n;
    }
  }
  if (b.codEnabled !== undefined) patch.codEnabled = !!b.codEnabled;
  const doc = await Settings.findOneAndUpdate(
    { key: "main" },
    { $set: patch, $setOnInsert: { key: "main" } },
    { upsert: true, new: true, runValidators: true },
  );
  res.json({ success: true, settings: doc });
});
