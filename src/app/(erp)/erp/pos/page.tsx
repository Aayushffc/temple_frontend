"use client";

import { useState } from "react";
import { Minus, Plus, Receipt, Store } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function PosInventoryPage() {
  const { activeTenant, inventory, adjustInventoryStock } = useTenant();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [receiptSeq, setReceiptSeq] = useState(10042);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);

  const addToCart = (id: string) =>
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

  const removeFromCart = (id: string) =>
    setCart((prev) => {
      const next = { ...prev };
      if ((next[id] ?? 0) <= 1) delete next[id];
      else next[id] -= 1;
      return next;
    });

  const cartItems = inventory
    .filter((i) => (cart[i.id] ?? 0) > 0)
    .map((i) => ({ ...i, qty: cart[i.id] }));

  const total = cartItems.reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0,
  );

  function handleCheckout() {
    if (cartItems.length === 0) return;
    cartItems.forEach((item) => adjustInventoryStock(item.id, -item.qty));
    const nextSeq = receiptSeq + 1;
    setReceiptSeq(nextSeq);
    setLastReceipt(
      `POS-${nextSeq} • ${formatCurrency(total)} settled`,
    );
    setCart({});
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Online POS Counter &amp; Samagri Inventory
          </h2>
          <p className="text-sm text-stone-600">
            Counter sales for Prasadam, Pooja Samagri &amp; publications with
            automatic stock deduction.
          </p>
        </div>
        <Badge variant="saffron">
          Active Counters: {activeTenant.countersActive} /{" "}
          {activeTenant.entitlements.maxCounters}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inventory & Item Picker */}
        <Card className="lg:col-span-8">
          <CardHeader
            title="Prasadam & Samagri Stock"
            description="Click Add to Bill for counter sale or adjust inventory directly"
          />
          <div className="divide-y divide-stone-100">
            {inventory.map((item) => {
              const isLow = item.stock <= item.reorderLevel;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-stone-400">
                        {item.sku}
                      </span>
                      <Badge variant={isLow ? "danger" : "neutral"}>
                        {isLow ? "Low Stock" : item.category}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-stone-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {formatCurrency(item.unitPrice)} / {item.unit} • In stock:{" "}
                      <strong className={isLow ? "text-rose-600" : ""}>
                        {item.stock} {item.unit}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, -1)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 cursor-pointer"
                      aria-label="Decrease stock"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, 1)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 cursor-pointer"
                      aria-label="Increase stock"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addToCart(item.id)}
                      disabled={item.stock === 0}
                    >
                      Add to Bill
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Counter Register */}
        <Card className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <CardHeader
              title="Counter #1 Register"
              description="Main Gate Prasadam Desk"
              action={<Store className="h-4 w-4 text-orange-600" />}
            />
            <div className="p-5 space-y-3">
              {cartItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-stone-500">
                  Select items from the stock list to create a counter order.
                </p>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs border-b border-stone-100 pb-2"
                  >
                    <div>
                      <p className="font-semibold text-stone-900">
                        {item.name}
                      </p>
                      <p className="text-stone-500">
                        {item.qty} × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">
                        {formatCurrency(item.qty * item.unitPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-rose-600 hover:underline cursor-pointer"
                      >
                        −
                      </button>
                    </div>
                  </div>
                ))
              )}

              {lastReceipt ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 flex items-center gap-2">
                  <Receipt className="h-4 w-4 shrink-0" />
                  <span>{lastReceipt}</span>
                </div>
              ) : null}
            </div>
          </div>

          <div className="border-t border-stone-100 p-5 space-y-3 bg-[#fcfaf7] rounded-b-2xl">
            <div className="flex items-center justify-between text-sm font-bold text-stone-900">
              <span>Counter Total</span>
              <span className="text-lg">{formatCurrency(total)}</span>
            </div>
            <Button
              className="w-full"
              disabled={cartItems.length === 0}
              onClick={handleCheckout}
            >
              Complete Sale &amp; Print Receipt
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
