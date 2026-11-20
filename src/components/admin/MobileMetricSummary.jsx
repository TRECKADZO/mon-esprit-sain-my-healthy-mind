import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Condensed metric summary shown on phones in place of the Recharts graphs.
 * Desktop keeps the full charts.
 */
export default function MobileMetricSummary({ title, items = [] }) {
  if (!items.length) return null;

  return (
    <Card className="border-none shadow-lg md:hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0"
          >
            <span className="text-sm text-muted-foreground">{item.label}</span>
            <span className="text-sm font-semibold text-foreground">{item.value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}