"use client";

import React, { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

const DATA = {
  samsung: [
    { id: "s25-ultra", brand: "Samsung", name: "Galaxy S25 Ultra", price: 8999, img: "https://samsungbrshop.vtexassets.com/arquivos/ids/249903-600-auto" },
    { id: "a55-5g", brand: "Samsung", name: "Galaxy A55 5G", price: 1899, img: "https://samsungbrshop.vtexassets.com/arquivos/ids/229995-600-auto" },
    { id: "z-flip-7", brand: "Samsung", name: "Galaxy Z Flip7", price: 5999, img: "https://samsungbrshop.vtexassets.com/arquivos/ids/258215-600-auto" },
  ],
  motorola: [
    { id: "edge-60-pro", brand: "Motorola", name: "Edge 60 Pro", price: 3499, img: "https://brmotorolanew.vtexassets.com/arquivos/ids/173376-800-auto" },
    { id: "g56-5g", brand: "Motorola", name: "Moto G56 5G", price: 1499, img: "https://brmotorolanew.vtexassets.com/arquivos/ids/173927-800-auto" },
  ],
  asus: [
    { id: "zenbook-14", brand: "ASUS", name: "Zenbook 14 OLED", price: 7499, img: "https://br.store.asus.com/media/catalog/product/z/e/zenbook_14_oled_ux3405ma_product_photo_3b_ponder_blue_00_2.png" },
  ],
};

const CART_KEY = "jovemtec_cart_v3";

function brl(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function StoreContent() {
  const searchParams = useSearchParams();

  const [tab, setTab] = useState("samsung");
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (Array.isArray(saved)) setCart(saved);
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const cartQty = useMemo(() => cart.reduce((acc, item) => acc + (item.qty || 0), 0), [cart]);
  const total = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      return [...prev, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleCheckout = async () => {
    setLoading(true);
    const response = await fetch("/api/checkout/create-preference", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((item) => ({
          id: item.id,
          title: item.name,
          unit_price: item.price,
          quantity: item.qty,
        })),
      }),
    });
    const data = await response.json();
    if (data.init_point) window.location.href = data.init_point;
    setLoading(false);
  };

  return (
    <div>
      <header style={{ padding: 16, borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}>
        <b>JOVEMTEC.</b>
        <button onClick={() => setIsCartOpen(true)}>🛒 {cartQty}</button>
      </header>

      <main style={{ padding: 24 }}>
        <div style={{ marginBottom: 16 }}>
          {Object.keys(DATA).map((brand) => (
            <button key={brand} onClick={() => setTab(brand)} style={{ marginRight: 8 }}>
              {brand.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {DATA[tab].map((product) => (
            <div key={product.id} style={{ border: "1px solid #eee", padding: 16 }}>
              <img src={product.img} style={{ height: 120, objectFit: "contain", width: "100%" }} />
              <h3>{product.name}</h3>
              <b>{brl(product.price)}</b>
              <button onClick={() => addToCart(product)}>Adicionar</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <StoreContent />
    </Suspense>
  );
}
