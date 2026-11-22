import { createSlice } from "@reduxjs/toolkit";

// items = wishlist mein jo product ids hain (Navbar ka heart count yahin se aata hai)
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: [] },
  reducers: {
    setWishlist: (s, a) => {
      s.items = a.payload;
    },
    addWish: (s, a) => {
      if (!s.items.includes(a.payload)) s.items.push(a.payload);
    },
    removeWish: (s, a) => {
      s.items = s.items.filter((id) => id !== a.payload);
    },
    clearWishlist: (s) => {
      s.items = [];
    },
  },
});

export const { setWishlist, addWish, removeWish, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
