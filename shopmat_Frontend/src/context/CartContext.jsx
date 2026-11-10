import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
} from "react";
import { api } from "../services/api";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "shopmart-cart";

const initialState = {
  items: [],
  loaded: false,
};

// Cart Reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_TO_CART": {
      const product = action.payload;

      const existing = state.items.find((item) => item.id === product.id);

      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: item.quantity + (product.quantity || 1),
                }
              : item,
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            ...product,
            quantity: product.quantity || 1,
          },
        ],
      };
    }

    case "REMOVE_FROM_CART":
      return {
        ...state,
        items: state.items.filter(
          (item) => String(item.id) !== String(action.payload),
        ),
      };

    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? {
                ...item,
                quantity: Math.max(1, Number(action.payload.quantity) || 1),
              }
            : item,
        ),
      };

    case "CLEAR_CART":
      return {
        ...state,
        items: [],
      };

    case "SET_CART":
      return {
        ...state,
        items: Array.isArray(action.payload) ? action.payload : [],
        loaded: true,
      };

    default:
      return state;
  }
};

// Cart Provider
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        dispatch({
          type: "SET_CART",
          payload: Array.isArray(parsed) ? parsed : [],
        });
      } else {
        dispatch({
          type: "SET_CART",
          payload: [],
        });
      }
    } catch (error) {
      console.error("Cart loading error:", error);

      dispatch({
        type: "SET_CART",
        payload: [],
      });
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!state.loaded) return;

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
    } catch (error) {
      console.error("Cart saving error:", error);
    }
  }, [state.items, state.loaded]);

  // Add to cart
  const addToCart = (product) => {
    dispatch({
      type: "ADD_TO_CART",
      payload: product,
    });
  };

  // Remove from cart
  const removeFromCart = (id) => {
    dispatch({
      type: "REMOVE_FROM_CART",
      payload: id,
    });
  };
  // Update quantity
  const updateQuantity = (id, quantity) => {
    dispatch({
      type: "UPDATE_QUANTITY",
      payload: {
        id,
        quantity: Number(quantity),
      },
    });
  };

  // Clear cart
  const clearCart = () => {
    dispatch({
      type: "CLEAR_CART",
    });
  };

  // Refresh cart
  const refreshCart = () => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);

      dispatch({
        type: "SET_CART",
        payload: saved ? JSON.parse(saved) : [],
      });
    } catch (error) {
      console.error("Cart refresh error:", error);
    }
  };

  // Total quantity
  const totalItems = useMemo(
    () =>
      state.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [state.items],
  );

  // Subtotal
  const subtotal = useMemo(
    () =>
      state.items.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 0),
        0,
      ),
    [state.items],
  );

  // Total calculations
  const totals = useMemo(() => {
    const lines = state.items.length;

    return {
      lines,
      totalItems,
      subtotal,
      discount: 0,
      deliveryCharge: 0,
      orderTotal: subtotal,
    };
  }, [state.items, totalItems, subtotal]);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        totals,
        totalItems,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom Hook
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
};
