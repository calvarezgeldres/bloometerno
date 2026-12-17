import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { Product, CartItem, Order, StoreSettings, Category, ProductVariant } from "../types/store";
import { db, checkApiConnection, DbProductInput } from "../../lib/db";
import { cartKey, variantPrice } from "../../lib/catalog";

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    num: "01",
    name: "Mostacilla rosado pálido 2mm",
    price: 1490,
    stock: 25,
    badge: "Más vendido",
    badgeType: "hot",
    image: "https://images.unsplash.com/photo-1560847133-e6f64dc352ea?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Mostacillas rosadas ensartadas",
    category: "Mostacillas",
    description: "Mostacillas de vidrio seleccionadas de 2mm, terminación mate satinada ideal para pulseras delicadas.",
    isActive: true,
  },
  {
    id: 2,
    num: "02",
    name: "Piedra ojo de tigre natural",
    price: 3900,
    stock: 14,
    badge: "Nuevo",
    badgeType: "new",
    image: "https://images.unsplash.com/photo-1766038844075-d997429c85ef?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Piedra ojo de tigre pulida natural",
    category: "Piedras",
    description: "Piedra semipreciosa ojo de tigre con vetas doradas naturales y pulido suave de alta durabilidad.",
    isActive: true,
  },
  {
    id: 3,
    num: "03",
    name: "Cristal facetado verde oliva",
    price: 2200,
    stock: 18,
    badge: "Nuevo",
    badgeType: "new",
    image: "https://images.unsplash.com/photo-1556376752-19770d78207f?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Cristales facetados color verde",
    category: "Cristales",
    description: "Cuentas de cristal con facetas reflectantes en tonalidad verde oliva, destellos cálidos al sol.",
    isActive: true,
  },
  {
    id: 5,
    num: "05",
    name: "Separadores dorado suave x20",
    price: 2490,
    stock: 30,
    badge: "Más vendido",
    badgeType: "hot",
    image: "https://images.unsplash.com/photo-1658915250017-bee8f8f0d9a6?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Separadores dorados para bisutería artesanal",
    category: "Herramientas",
    description: "Pack de 20 separadores metálicos con baño dorado libre de níquel, resistentes al uso diario.",
    isActive: true,
  },
  {
    id: 6,
    num: "06",
    name: "Mix mostacillas crema y beige",
    price: 3200,
    stock: 20,
    badge: null,
    badgeType: null,
    image: "https://images.unsplash.com/photo-1510229955695-588e1612a69b?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Mix de mostacillas en tonos crema",
    category: "Mostacillas",
    description: "Variedad de tonalidades orgánicas crema, marfil y beige tostado para creaciones sobrias y elegantes.",
    isActive: true,
  },
  {
    id: 7,
    num: "07",
    name: "Cuarzo rosa rodado natural",
    price: 4500,
    stock: 8,
    badge: "Nuevo",
    badgeType: "new",
    image: "https://images.unsplash.com/photo-1568551732226-3ad05aac9a76?w=600&h=700&fit=crop&auto=format&q=80",
    alt: "Cuarzo rosa rodado sobre superficie natural",
    category: "Piedras",
    description: "Piedra rodada suave al tacto con tonalidad rosa traslúcida y energía armonizadora.",
    isActive: true,
  },
];

/** Categorías del modo local (sin API). En Neon se siembran las mismas en neon/migration_categorias.sql. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-piedras", name: "Piedras", description: "Cuarzo, ámbar, ojo de tigre", image: "https://images.unsplash.com/photo-1560427450-00fa9481f01e?w=900&h=1100&fit=crop&auto=format&q=80", attributes: [], sortOrder: 1 },
  { id: "cat-mostacillas", name: "Mostacillas", description: "Decenas de colores y tamaños", image: "https://images.unsplash.com/photo-1560847133-e6f64dc352ea?w=600&h=500&fit=crop&auto=format&q=80", attributes: [], sortOrder: 2 },
  { id: "cat-cristales", name: "Cristales", description: "Facetados y brillantes", image: "https://images.unsplash.com/photo-1556376752-19770d78207f?w=600&h=500&fit=crop&auto=format&q=80", attributes: [], sortOrder: 3 },
  { id: "cat-herramientas", name: "Herramientas", description: "Hilos, cierres y accesorios", image: "https://images.unsplash.com/photo-1658915250017-bee8f8f0d9a6?w=600&h=500&fit=crop&auto=format&q=80", attributes: [], sortOrder: 5 },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  bankName: "Banco Santander",
  accountType: "Cuenta Corriente",
  accountNumber: "87-65432-1",
  accountRut: "76.980.123-K",
  accountHolder: "Bloom Eterno SpA",
  contactEmail: "contacto@bloometerno.cl",
  whatsappNumber: "+56961212115",
  freeShippingThreshold: 70000,
};

interface StoreContextType {
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  orders: Order[];
  settings: StoreSettings;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isAdminOpen: boolean;
  isCloudConnected: boolean;
  /** Ya se intentó cargar el catálogo desde la API (con o sin éxito) */
  isCatalogLoaded: boolean;
  setIsCartOpen: (open: boolean) => void;
  setIsCheckoutOpen: (open: boolean) => void;
  setIsAdminOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant | null, variantLabel?: string) => boolean;
  removeFromCart: (productId: string | number, variantId?: string | null) => void;
  updateQuantity: (productId: string | number, quantity: number, variantId?: string | null) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  createOrder: (orderData: Omit<Order, "id" | "orderNumber" | "createdAt" | "status">) => Promise<Order>;
  addProduct: (product: Omit<Product, "id">) => Promise<Product>;
  updateProduct: (id: string | number, updates: Partial<Product>) => Promise<void>;
  updateStock: (id: string | number, newStock: number) => Promise<void>;
  deleteProduct: (id: string | number) => Promise<void>;
  addCategory: (category: Omit<Category, "id" | "sortOrder" | "productCount">) => Promise<Category>;
  updateCategory: (id: string, updates: Partial<Omit<Category, "id" | "productCount">>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, newStatus: Order["status"]) => Promise<void>;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  resetCatalog: () => void;
  refreshOrders: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

const STORAGE_KEYS = {
  PRODUCTS: "bloom_products_v2",
  CART: "bloom_cart_v2",
  ORDERS: "bloom_orders_v2",
  SETTINGS: "bloom_settings_v2",
  CATEGORIES: "bloom_categories_v1",
};

/** Convierte una fila de la API (snake_case) al tipo Product (camelCase) */
export function mapDbProduct(row: any): Product {
  return {
    id: row.id,
    num: row.num ?? "",
    name: row.name,
    price: row.price,
    stock: row.stock ?? 0,
    category: row.category,
    categoryId: row.category_id ?? null,
    attributes: row.attributes ?? {},
    variants: (row.variants ?? []).map((v: any) => ({
      id: v.id,
      options: v.options ?? {},
      stock: v.stock ?? 0,
      price: v.price ?? null,
      image: v.image ?? null,
      sku: v.sku ?? null,
    })),
    badge: row.badge ?? null,
    badgeType: row.badge_type ?? null,
    image: row.image,
    alt: row.alt ?? row.name,
    description: row.description ?? null,
    isActive: row.is_active ?? true,
  };
}

export function mapDbCategory(row: any): Category {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? null,
    image: row.image ?? null,
    attributes: row.attributes ?? [],
    sortOrder: row.sort_order ?? 0,
    productCount: row.product_count ?? 0,
  };
}

/** Producto (camelCase) → cuerpo para la API de productos */
function toDbProductInput(p: Partial<Product>): Partial<DbProductInput> {
  const out: Partial<DbProductInput> = {};
  if (p.num !== undefined)         out.num         = p.num;
  if (p.name !== undefined)        out.name        = p.name;
  if (p.price !== undefined)       out.price       = p.price;
  if (p.stock !== undefined)       out.stock       = p.stock;
  if (p.category !== undefined)    out.category    = p.category;
  if (p.categoryId !== undefined)  out.category_id = p.categoryId;
  if (p.attributes !== undefined)  out.attributes  = p.attributes;
  if (p.badge !== undefined)       out.badge       = p.badge;
  if (p.badgeType !== undefined)   out.badge_type  = p.badgeType;
  if (p.image !== undefined)       out.image       = p.image;
  if (p.alt !== undefined)         out.alt         = p.alt;
  if (p.description !== undefined) out.description = p.description;
  if (p.variants !== undefined) {
    out.variants = p.variants.map((v) => ({
      id: v.id,
      options: v.options,
      stock: v.stock,
      price: v.price ?? null,
      image: v.image ?? null,
      sku: v.sku ?? null,
    }));
  }
  return out;
}

/** Si el producto tiene variantes, su stock es la suma de las variantes */
function withVariantStock(p: Product): Product {
  return p.variants && p.variants.length > 0 ? { ...p, stock: p.variants.reduce((acc, v) => acc + v.stock, 0) } : p;
}

/** Convierte una fila de la API al tipo Order (camelCase) */
export function mapDbOrder(o: any): Order {
  return {
    id: o.id,
    orderNumber: o.order_number,
    customer: {
      name: o.customer_name,
      rut: o.customer_rut,
      email: o.customer_email,
      phone: o.customer_phone,
      region: o.region,
      comuna: o.comuna,
      address: o.address,
      notes: o.notes,
    },
    shippingMethod: o.shipping_method,
    shippingCost: o.shipping_cost,
    subtotal: o.subtotal,
    total: o.total,
    paymentMethod: o.payment_method,
    status: o.status,
    items: (o.order_items ?? []).map((item: any) => ({
      productId: item.product_id,
      productName: item.product_name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      variantId: item.variant_id ?? null,
      variantLabel: item.variant_label ?? null,
    })),
    createdAt: o.created_at,
  };
}

/** Lee un valor guardado en el navegador; sin localStorage (modo privado, servidor) usa el valor por defecto */
function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Catálogo que viene escrito en las páginas pre-armadas (scripts/prerender.mjs), con las
 * filas tal como las entrega la API. Solo lleva los ajustes públicos: los datos de la
 * cuenta bancaria no se escriben en el HTML (los buscadores lo leen) y se piden a la API
 * después, como siempre.
 */
export interface CatalogSnapshot {
  products: any[];
  categories: any[];
  settings: Pick<StoreSettings, "contactEmail" | "whatsappNumber" | "freeShippingThreshold">;
}

export const StoreProvider: React.FC<{ children: React.ReactNode; snapshot?: CatalogSnapshot }> = ({ children, snapshot }) => {
  // Con catálogo pre-cargado, el primer dibujo tiene que ser idéntico al HTML armado en el
  // build (si no, React descarta ese HTML y lo vuelve a dibujar). Por eso no se lee nada del
  // navegador al iniciar: el carrito y los pedidos guardados se recuperan al montar.
  const [products, setProducts] = useState<Product[]>(() =>
    snapshot ? snapshot.products.map(mapDbProduct) : readStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    snapshot ? snapshot.categories.map(mapDbCategory) : readStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );
  const [cart, setCart] = useState<CartItem[]>(() => (snapshot ? [] : readStorage(STORAGE_KEYS.CART, [])));
  const [orders, setOrders] = useState<Order[]>(() => (snapshot ? [] : readStorage(STORAGE_KEYS.ORDERS, [])));
  const [settings, setSettings] = useState<StoreSettings>(() =>
    snapshot ? { ...DEFAULT_SETTINGS, ...snapshot.settings } : readStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  // Hasta que esto sea true, los productos pueden ser los guardados en el navegador
  // o la semilla: la página de detalle espera antes de decir "no encontrado".
  const [isCatalogLoaded, setIsCatalogLoaded] = useState(false);

  // Hasta recuperar el carrito y los pedidos guardados no se escriben: si no, el
  // carrito vacío del primer dibujo borraría el que el cliente tenía en el navegador.
  const storageRestored = useRef(!snapshot);

  // Persistencia en localStorage
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)); } catch { /* noop */ }
  }, [products]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories)); } catch { /* noop */ }
  }, [categories]);

  useEffect(() => {
    if (!storageRestored.current) return;
    try { localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)); } catch { /* noop */ }
  }, [cart]);

  useEffect(() => {
    if (!storageRestored.current) return;
    try { localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders)); } catch { /* noop */ }
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)); } catch { /* noop */ }
  }, [settings]);

  // Página pre-armada: recuperar lo guardado en el navegador una vez montada
  useEffect(() => {
    if (storageRestored.current) return;
    setCart(readStorage(STORAGE_KEYS.CART, []));
    setOrders(readStorage(STORAGE_KEYS.ORDERS, []));
    storageRestored.current = true;
  }, []);

  // Carga inicial desde la API de Neon
  const fetchNeonProducts = useCallback(async () => {
    try {
      // Si la API responde, Neon manda aunque el catálogo venga vacío: antes un
      // catálogo vacío dejaba el panel en "modo local" y lo que se editaba
      // quedaba solo en el navegador, sin llegar nunca a la base de datos.
      const rows = await db.products.list();
      if (Array.isArray(rows)) {
        setProducts(rows.map(mapDbProduct));
        setIsCloudConnected(true);
      }
    } catch (e) {
      console.warn("API Neon no disponible, usando almacenamiento local:", e);
      setIsCloudConnected(false);
    }
  }, []);

  const fetchNeonCategories = useCallback(async () => {
    try {
      const rows = await db.categories.list();
      if (rows) setCategories(rows.map(mapDbCategory));
    } catch (e) {
      console.warn("Error cargando categorías de Neon:", e);
    }
  }, []);

  const fetchNeonOrders = useCallback(async () => {
    try {
      const rows = await db.orders.list();
      if (rows) setOrders(rows.map(mapDbOrder));
    } catch (e) {
      console.warn("Error cargando pedidos de Neon:", e);
    }
  }, []);

  const fetchNeonSettings = useCallback(async () => {
    try {
      const row = await db.settings.get();
      if (row) {
        setSettings({
          bankName: row.bank_name,
          accountType: row.account_type,
          accountNumber: row.account_number,
          accountRut: row.account_rut,
          accountHolder: row.account_holder,
          contactEmail: row.contact_email,
          whatsappNumber: row.whatsapp_number,
          freeShippingThreshold: row.free_shipping_threshold,
        });
      }
    } catch (e) {
      console.warn("Error cargando configuración de Neon:", e);
    }
  }, []);

  useEffect(() => {
    // Verificar conexión y cargar datos al montar
    checkApiConnection().then(async (connected) => {
      if (connected) {
        fetchNeonCategories();
        fetchNeonOrders();
        fetchNeonSettings();
        await fetchNeonProducts();
      }
      setIsCatalogLoaded(true);
    });
  }, [fetchNeonCategories, fetchNeonProducts, fetchNeonOrders, fetchNeonSettings]);

  // Cálculos de carrito (el precio puede venir de la variante elegida)
  const cartTotal = cart.reduce((acc, item) => acc + variantPrice(item.product, item.variant) * item.quantity, 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const itemKey = (item: CartItem) => cartKey(item.product.id, item.variant?.id);

  const addToCart = (product: Product, quantity = 1, variant?: ProductVariant | null, variantLabel?: string): boolean => {
    const currentStock = variant ? variant.stock : product.stock;
    if (currentStock <= 0) return false;

    const key = cartKey(product.id, variant?.id);
    let addedSuccessfully = true;

    setCart((prevCart) => {
      const existing = prevCart.find((i) => itemKey(i) === key);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > currentStock) {
          addedSuccessfully = false;
          return prevCart.map((i) => (itemKey(i) === key ? { ...i, quantity: currentStock } : i));
        }
        return prevCart.map((i) => (itemKey(i) === key ? { ...i, quantity: newQty } : i));
      } else {
        const initialQty = Math.min(quantity, currentStock);
        return [...prevCart, { product, quantity: initialQty, variant: variant ?? null, variantLabel }];
      }
    });

    setIsCartOpen(true);
    return addedSuccessfully;
  };

  const removeFromCart = (productId: string | number, variantId?: string | null) => {
    const key = cartKey(productId, variantId);
    setCart((prev) => prev.filter((i) => itemKey(i) !== key));
  };

  const updateQuantity = (productId: string | number, quantity: number, variantId?: string | null) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    const key = cartKey(productId, variantId);
    setCart((prev) =>
      prev.map((item) => {
        if (itemKey(item) === key) {
          const maxStock = item.variant ? item.variant.stock : item.product.stock;
          return { ...item, quantity: Math.min(quantity, maxStock) };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCart([]);

  // Crear pedido — Neon descuenta el stock en el servidor
  const createOrder = async (
    orderData: Omit<Order, "id" | "orderNumber" | "createdAt" | "status">
  ): Promise<Order> => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `BLOOM-${randomSuffix}`;
    const now = new Date().toISOString();

    // Descontar stock localmente (optimistic update), por variante cuando corresponde
    setProducts((prev) =>
      prev.map((prod) => {
        const orderedItems = orderData.items.filter((i) => String(i.productId) === String(prod.id));
        if (orderedItems.length === 0) return prod;
        if (prod.variants && prod.variants.length > 0) {
          return withVariantStock({
            ...prod,
            variants: prod.variants.map((v) => {
              const qty = orderedItems.filter((i) => i.variantId === v.id).reduce((acc, i) => acc + i.quantity, 0);
              return qty > 0 ? { ...v, stock: Math.max(0, v.stock - qty) } : v;
            }),
          });
        }
        const qty = orderedItems.reduce((acc, i) => acc + i.quantity, 0);
        return { ...prod, stock: Math.max(0, prod.stock - qty) };
      })
    );

    const newOrder: Order = {
      ...orderData,
      id: `local-${Date.now()}`,
      orderNumber,
      status: "Pendiente de transferencia",
      createdAt: now,
    };

    // Sincronizar con Neon
    if (isCloudConnected) {
      try {
        const apiPayload = {
          order_number: orderNumber,
          customer_name: orderData.customer.name,
          customer_rut: orderData.customer.rut,
          customer_email: orderData.customer.email,
          customer_phone: orderData.customer.phone,
          region: orderData.customer.region,
          comuna: orderData.customer.comuna,
          address: orderData.customer.address,
          notes: orderData.customer.notes ?? "",
          shipping_method: orderData.shippingMethod,
          shipping_cost: orderData.shippingCost,
          subtotal: orderData.subtotal,
          total: orderData.total,
          payment_method: orderData.paymentMethod,
          items: orderData.items.map((i) => ({
            product_id: typeof i.productId === "string" && i.productId.includes("-") ? i.productId : null,
            product_name: i.productName,
            price: i.price,
            quantity: i.quantity,
            image: i.image,
            variant_id: i.variantId ?? null,
            variant_label: i.variantLabel ?? null,
          })),
        };

        const created = await db.orders.create(apiPayload);
        newOrder.id = created.id;
      } catch (err) {
        console.warn("Fallo al sincronizar orden con Neon:", err);
      }
    }

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const addProduct = async (productData: Omit<Product, "id">): Promise<Product> => {
    const localId = `prod-${Date.now()}`;

    let newProd: Product = withVariantStock({
      ...productData,
      id: localId,
      // Sin SKU queda vacío: no se inventa un código correlativo
      num: productData.num ?? "",
      isActive: true,
    });

    // Con la API conectada, un error se propaga para que el panel lo muestre
    if (isCloudConnected) {
      const created = await db.products.create({
        ...toDbProductInput(newProd),
        alt: newProd.alt ?? newProd.name,
        description: newProd.description ?? null,
        badge: newProd.badge ?? null,
        badge_type: newProd.badgeType ?? null,
      } as DbProductInput);
      newProd = mapDbProduct(created);
    }

    setProducts((prev) => [newProd, ...prev]);
    return newProd;
  };

  const updateStock = async (id: string | number, newStock: number) => {
    const validStock = Math.max(0, newStock);
    setProducts((prev) =>
      prev.map((p) => (String(p.id) === String(id) ? { ...p, stock: validStock } : p))
    );

    if (isCloudConnected) {
      try {
        await db.products.update(String(id), { stock: validStock });
      } catch (e) {
        console.warn("Error actualizando stock en Neon:", e);
      }
    }
  };

  const updateProduct = async (id: string | number, updates: Partial<Product>) => {
    // Con la API conectada, el producto queda tal como lo devuelve el servidor
    // (ids reales de las variantes y stock recalculado); un error se propaga al panel.
    if (isCloudConnected) {
      // num (el código/SKU del producto) sí se envía: la API permite cambiarlo
      const { category: _ignored, ...rest } = updates;
      const updated = await db.products.update(String(id), toDbProductInput(rest));
      setProducts((prev) => prev.map((p) => (String(p.id) === String(id) ? mapDbProduct(updated) : p)));
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (String(p.id) === String(id) ? withVariantStock({ ...p, ...updates }) : p))
    );
  };

  // ─── Categorías ──────────────────────────────────────────────────────────────

  const addCategory = async (data: Omit<Category, "id" | "sortOrder" | "productCount">): Promise<Category> => {
    let newCat: Category = {
      ...data,
      id: `cat-${Date.now()}`,
      sortOrder: categories.reduce((max, c) => Math.max(max, c.sortOrder), 0) + 1,
      productCount: 0,
    };

    if (isCloudConnected) {
      const created = await db.categories.create({
        name: data.name,
        description: data.description ?? null,
        image: data.image ?? null,
        attributes: data.attributes,
      });
      newCat = mapDbCategory(created);
    } else if (categories.some((c) => c.name.toLowerCase() === data.name.trim().toLowerCase())) {
      throw new Error(`Ya existe una categoría llamada "${data.name}"`);
    }

    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const updateCategory = async (id: string, updates: Partial<Omit<Category, "id" | "productCount">>) => {
    const current = categories.find((c) => c.id === id);
    let next: Category = { ...current!, ...updates };

    if (isCloudConnected) {
      const updated = await db.categories.update(id, {
        name: updates.name,
        description: updates.description,
        image: updates.image,
        attributes: updates.attributes,
        sort_order: updates.sortOrder,
      });
      next = mapDbCategory(updated);
    }

    setCategories((prev) => prev.map((c) => (c.id === id ? next : c)));
    // El nombre de la categoría se copia en cada producto
    if (current && next.name !== current.name) {
      setProducts((prev) =>
        prev.map((p) =>
          p.categoryId === id || (!p.categoryId && p.category === current.name) ? { ...p, category: next.name } : p
        )
      );
    }
  };

  const deleteCategory = async (id: string) => {
    const cat = categories.find((c) => c.id === id);
    const inUse = products.filter((p) => p.categoryId === id || (!p.categoryId && p.category === cat?.name)).length;
    if (inUse > 0) {
      throw new Error(
        `No se puede eliminar: la categoría tiene ${inUse} producto(s). Muévelos a otra categoría o elimínalos primero.`
      );
    }

    if (isCloudConnected) await db.categories.delete(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const deleteProduct = async (id: string | number) => {
    setProducts((prev) => prev.filter((p) => String(p.id) !== String(id)));

    if (isCloudConnected) {
      try {
        await db.products.delete(String(id));
      } catch (e) {
        console.warn("Error eliminando producto de Neon:", e);
      }
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    if (isCloudConnected) {
      try {
        await db.orders.updateStatus(orderId, newStatus);
      } catch (e) {
        console.warn("Error actualizando estado en Neon:", e);
      }
    }
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));

    if (isCloudConnected) {
      const dbSettings: Record<string, any> = {};
      if (newSettings.bankName !== undefined)              dbSettings.bank_name               = newSettings.bankName;
      if (newSettings.accountType !== undefined)           dbSettings.account_type            = newSettings.accountType;
      if (newSettings.accountNumber !== undefined)         dbSettings.account_number          = newSettings.accountNumber;
      if (newSettings.accountRut !== undefined)            dbSettings.account_rut             = newSettings.accountRut;
      if (newSettings.accountHolder !== undefined)         dbSettings.account_holder          = newSettings.accountHolder;
      if (newSettings.contactEmail !== undefined)          dbSettings.contact_email           = newSettings.contactEmail;
      if (newSettings.whatsappNumber !== undefined)        dbSettings.whatsapp_number         = newSettings.whatsappNumber;
      if (newSettings.freeShippingThreshold !== undefined) dbSettings.free_shipping_threshold = newSettings.freeShippingThreshold;

      db.settings.update(dbSettings).catch((e) =>
        console.warn("Error guardando configuración en Neon:", e)
      );
    }
  };

  const resetCatalog = () => {
    setProducts(DEFAULT_PRODUCTS);
    setCategories(DEFAULT_CATEGORIES);
    setCart([]);
    setOrders([]);
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        cart,
        orders,
        settings,
        isCartOpen,
        isCheckoutOpen,
        isAdminOpen,
        isCloudConnected,
        isCatalogLoaded,
        setIsCartOpen,
        setIsCheckoutOpen,
        setIsAdminOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
        createOrder,
        addProduct,
        updateProduct,
        updateStock,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
        updateSettings,
        resetCatalog,
        refreshOrders: fetchNeonOrders,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore debe usarse dentro de un StoreProvider");
  }
  return context;
};
