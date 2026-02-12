import { useEffect, useRef, useState } from "react";
import { type GoldPrice, type CurrencyPrice } from "@shared/schema";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface PriceItemProps {
  item: GoldPrice | CurrencyPrice;
}

type FlashDirection = "up" | "down" | null;

const formatPrice = (price: string): string => {
  if (!price) return "-";

  const value = Number.parseFloat(price.replace(",", "."));
  if (Number.isNaN(value)) return price;

  let [integer, decimal] = value.toFixed(2).split(".");
  integer = parseInt(integer, 10).toLocaleString("tr-TR");
  return `${integer},${decimal}`;
};

const parseNumber = (value: string) => {
  if (!value) return Number.NaN;
  const normalized = value.replace(/\s+/g, "").replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

export default function PriceItem({ item }: PriceItemProps) {
  const prevSellRef = useRef<number | null>(null);
  const flashTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flash, setFlash] = useState<FlashDirection>(null);

  useEffect(() => {
    const currentSell = parseNumber(item.sellPrice);
    if (!Number.isFinite(currentSell)) return;

    if (prevSellRef.current !== null && currentSell !== prevSellRef.current) {
      const direction: FlashDirection = currentSell > prevSellRef.current ? "up" : "down";
      setFlash(direction);
      if (flashTimeoutRef.current) {
        clearTimeout(flashTimeoutRef.current);
      }
      flashTimeoutRef.current = setTimeout(() => {
        setFlash(null);
      }, 900);
    }

    prevSellRef.current = currentSell;

    return () => {
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    };
  }, [item.sellPrice]);

  const cleanedChange = item.change ?? "0";
  const changeValue = Number.parseFloat(cleanedChange.replace(/[^\d.-]/g, "")) || 0;

  const isPositive = changeValue > 0;
  const isNegative = changeValue < 0;
  const isNeutral = changeValue === 0;

  return (
    <div
      className={`flex items-center bg-white px-3 sm:px-4 py-3 border-b border-gray-200 min-h-[56px] sm:min-h-[60px] transition-colors ${
        flash === "up" ? "price-flash-up" : flash === "down" ? "price-flash-down" : ""
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col">
        <span className="font-semibold text-gray-900 text-sm sm:text-base truncate">{item.name}</span>
        <div
          className={`flex items-center mt-1 text-[10px] sm:text-xs font-medium ${
            isPositive ? "text-green-600" : isNegative ? "text-red-600" : "text-gray-500"
          }`}
        >
          {isPositive && <TrendingUp className="w-3 h-3 mr-1" />}
          {isNegative && <TrendingDown className="w-3 h-3 mr-1" />}
          {isNeutral && <Minus className="w-3 h-3 mr-1" />}
          <span>{cleanedChange.includes("%") ? cleanedChange : `${cleanedChange}%`}</span>
        </div>
      </div>

      <div className="w-20 sm:w-24 text-center flex items-center justify-center">
        <span className="font-bold text-gray-900 text-sm sm:text-base tabular-nums">
          {formatPrice(item.buyPrice)}
        </span>
      </div>

      <div className="w-20 sm:w-24 text-center flex items-center justify-center">
        <span className="font-bold text-gray-900 text-sm sm:text-base tabular-nums">
          {formatPrice(item.sellPrice)}
        </span>
      </div>
    </div>
  );
}
