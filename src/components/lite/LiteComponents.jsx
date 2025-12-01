import React from "react";

// Ultra-lightweight card
export function LiteCard({ children, className = "", onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-white border border-gray-200 rounded-lg p-3 ${onClick ? 'active:bg-gray-50' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

// Minimal button
export function LiteButton({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-indigo-600 text-white",
    secondary: "bg-gray-100 text-gray-700",
    ghost: "text-gray-600"
  };
  
  return (
    <button 
      className={`px-3 py-2 rounded-lg text-sm font-medium active:opacity-80 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// Text-only badge (no background processing)
export function LiteBadge({ children, color = "gray" }) {
  const colors = {
    green: "text-green-600",
    yellow: "text-yellow-600", 
    red: "text-red-600",
    blue: "text-blue-600",
    gray: "text-gray-500"
  };
  
  return (
    <span className={`text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
}

// Simple progress bar (no animations)
export function LiteProgress({ value, max = 100 }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
      <div 
        className="h-full bg-indigo-500 rounded-full"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

// Minimal list item
export function LiteListItem({ title, subtitle, value, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center justify-between py-3 border-b border-gray-100 last:border-0 ${onClick ? 'active:bg-gray-50' : ''}`}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-gray-900 truncate">{title}</div>
        {subtitle && <div className="text-xs text-gray-500 truncate">{subtitle}</div>}
      </div>
      {value && <div className="text-sm font-semibold text-gray-900 ml-2">{value}</div>}
    </div>
  );
}

// Simple stat display
export function LiteStat({ label, value, trend }) {
  return (
    <div className="text-center p-2">
      <div className="text-xl font-bold text-gray-900">{value}</div>
      <div className="text-[10px] text-gray-500 uppercase">{label}</div>
      {trend && (
        <div className={`text-[10px] ${trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-400'}`}>
          {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

// Skeleton loader (minimal)
export function LiteSkeleton({ lines = 1, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${80 - i * 15}%` }} />
      ))}
    </div>
  );
}

// Empty state
export function LiteEmpty({ message }) {
  return (
    <div className="py-8 text-center text-sm text-gray-400">
      {message}
    </div>
  );
}

// Section header
export function LiteSection({ title, action, children }) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}