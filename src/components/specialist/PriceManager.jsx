import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CurrencySelector, formatPrice } from "./CurrencySelector";
import { DollarSign } from "lucide-react";

const sessionTypes = {
  video: { label: "Vidéo", icon: "🎥" },
  phone: { label: "Téléphone", icon: "☎️" },
  chat: { label: "Chat", icon: "💬" },
  in_person: { label: "En personne", icon: "👤" }
};

export default function PriceManager({ prices = {}, currency = "EUR", onUpdate }) {
  const [sessionPrices, setSessionPrices] = useState(prices);
  const [selectedCurrency, setSelectedCurrency] = useState(currency || "EUR");

  const handlePriceChange = (sessionType, value) => {
    const numValue = parseFloat(value) || 0;
    const updated = { ...sessionPrices, [sessionType]: numValue };
    setSessionPrices(updated);
  };

  const handleCurrencyChange = (newCurrency) => {
    setSelectedCurrency(newCurrency);
    if (onUpdate) {
      onUpdate(sessionPrices, newCurrency);
    }
  };

  const handleSave = () => {
    if (onUpdate) {
      onUpdate(sessionPrices, selectedCurrency);
    }
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-500" />
          Tarifs des consultations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Devise */}
        <div>
          <Label className="block mb-2 font-semibold">Devise</Label>
          <CurrencySelector value={selectedCurrency} onChange={handleCurrencyChange} />
          <p className="text-xs text-gray-500 mt-2">
            Les prix seront affichés dans cette devise aux patients
          </p>
        </div>

        {/* Grille de prix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(sessionTypes).map(([key, { label, icon }]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {icon} {label}
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={sessionPrices[key] || ""}
                  onChange={(e) => handlePriceChange(key, e.target.value)}
                  className="flex-1"
                />
                <span className="flex items-center px-3 bg-gray-100 rounded text-sm font-medium text-gray-700">
                  {selectedCurrency === "FCFA" ? "FCFA" : selectedCurrency}
                </span>
              </div>
              {sessionPrices[key] && (
                <p className="text-xs text-gray-500 mt-1">
                  Affiché: {formatPrice(sessionPrices[key], selectedCurrency)}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Bouton de sauvegarde */}
        <Button onClick={handleSave} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white">
          Enregistrer les tarifs
        </Button>
      </CardContent>
    </Card>
  );
}