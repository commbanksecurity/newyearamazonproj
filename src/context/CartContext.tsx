"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2 } from "lucide-react";
import { CartItem, Product } from "@/types";

const CART_STORAGE_KEY = "ozzy_buys_cart_v1";
const ORDERS_STORAGE_KEY = "ozzy_buys_recent_orders_v1";

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (
    product: Product | CartItem["product"],
    quantity?: number,
    selectedSize?: string
  ) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedSize?: string
  ) => void;
  removeItem: (productId: string, selectedSize?: string) => void;
  clearCart: () => void;
  recentOrderNumbers: string[];
  saveOrderNumber: (orderNumber: string) => void;
  toastMessage: string | null;
}

function sameCartLine(
  item: CartItem,
  productId: string,
  selectedSize?: string
): boolean {
  return (
    item.product.id === productId &&
    (item.selectedSize ?? "") === (selectedSize ?? "")
  );
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [recentOrderNumbers, setRecentOrderNumbers] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders);
        if (Array.isArray(parsedOrders)) setRecentOrderNumbers(parsedOrders);
      }
    } catch {
      // Ignore corrupt localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, isHydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const addItem = useCallback(
    (
      product: Product | CartItem["product"],
      quantity = 1,
      selectedSize?: string
    ) => {
      const safeQty = Math.max(1, Math.min(20, quantity));
      const cleanSize = selectedSize?.trim() || undefined;
      const compactProduct: CartItem["product"] = {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        original_price: product.original_price,
        image_url: product.image_url,
        category: product.category,
        category_slug: product.category_slug,
        subcategory: product.subcategory,
        is_prime: product.is_prime,
        stock: product.stock,
      };

      setItems((prev) => {
        const idx = prev.findIndex((item) =>
          sameCartLine(item, product.id, cleanSize)
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(20, next[idx].quantity + safeQty),
          };
          return next;
        }
        return [
          ...prev,
          {
            product: compactProduct,
            quantity: safeQty,
            ...(cleanSize ? { selectedSize: cleanSize } : {}),
          },
        ];
      });

      showToast(
        cleanSize
          ? `Added ${product.brand} item (${cleanSize}) to your bag`
          : `Added ${product.brand} item to your bag`
      );
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, selectedSize?: string) => {
      const cleanSize = selectedSize?.trim() || undefined;
      setItems((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (item) => !sameCartLine(item, productId, cleanSize)
          );
        }
        return prev.map((item) =>
          sameCartLine(item, productId, cleanSize)
            ? { ...item, quantity: Math.min(20, quantity) }
            : item
        );
      });
    },
    []
  );

  const removeItem = useCallback((productId: string, selectedSize?: string) => {
    const cleanSize = selectedSize?.trim() || undefined;
    setItems((prev) =>
      prev.filter((item) => !sameCartLine(item, productId, cleanSize))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const saveOrderNumber = useCallback((orderNumber: string) => {
    setRecentOrderNumbers((prev) => {
      const next = [orderNumber, ...prev.filter((o) => o !== orderNumber)].slice(
        0,
        20
      );
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Number(
        items
          .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
          .toFixed(2)
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isHydrated,
        itemCount,
        subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        recentOrderNumbers,
        saveOrderNumber,
        toastMessage,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-sm font-medium text-ozzy-ink shadow-xl border border-emerald-200 ring-1 ring-black/5"
        >
          <CheckCircle2 className="h-4 w-4 text-ozzy-primary shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
