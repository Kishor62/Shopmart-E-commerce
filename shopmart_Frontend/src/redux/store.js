import { configureStore } from "@reduxjs/toolkit";
import wishlist from "./slices/wishlistSlice";
import notification from "./slices/notificationSlice";

export const store = configureStore({ reducer: { wishlist, notification } });
