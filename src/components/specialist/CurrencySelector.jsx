import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CURRENCY_SYMBOLS = {
  EUR: "€",
  USD: "$",
  FCFA: "FCFA"
};

const CONVERSION_RATES = {
  EUR: 1,
  USD: 1.1,
  FCFA: 656
};

export function CurrencySelector({ value, onChange, disabled = false }) {
  return (
    <Select value={value || "EUR"} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="EUR">€ Euro</SelectItem>
        <SelectItem value="USD">$ Dollar</SelectItem>
        <SelectItem value="FCFA">FCFA</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function formatPrice(amount, currency) {
  const symbol = CURRENCY_SYMBOLS[currency] || "€";
  if (currency === "FCFA") {
    return `${Math.round(amount)} ${symbol}`;
  }
  return `${symbol}${amount.toFixed(2)}`;
}

export function convertCurrency(amount, fromCurrency, toCurrency) {
  if (fromCurrency === toCurrency) return amount;
  const amountInEUR = amount / CONVERSION_RATES[fromCurrency];
  return amountInEUR * CONVERSION_RATES[toCurrency];
}

export function convertAndFormatPrice(amount, fromCurrency, toCurrency) {
  const converted = convertCurrency(amount, fromCurrency, toCurrency);
  return formatPrice(converted, toCurrency);
}