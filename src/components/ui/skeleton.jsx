import React from "react";
import { motion } from "framer-motion";

export function Skeleton({ className = "", variant = "default" }) {
  const baseClasses = "animate-pulse rounded-lg bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]";
  
  const variants = {
    default: "h-4",
    text: "h-3",
    title: "h-6",
    avatar: "h-12 w-12 rounded-full",
    card: "h-32",
    button: "h-10 rounded-xl",
    badge: "h-5 w-16 rounded-full"
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`${baseClasses} ${variants[variant] || variants.default} ${className}`}
      style={{
        animation: "shimmer 1.5s infinite",
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton variant="avatar" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="title" className="w-3/4" />
          <Skeleton variant="text" className="w-1/2" />
        </div>
      </div>
      <Skeleton variant="text" className="w-full" />
      <Skeleton variant="text" className="w-5/6" />
      <div className="flex gap-2">
        <Skeleton variant="badge" />
        <Skeleton variant="badge" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 5 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonMessage() {
  return (
    <div className="flex items-start gap-3 p-3 bg-white rounded-xl">
      <Skeleton variant="avatar" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="title" className="w-1/3" />
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
    </div>
  );
}

export function SkeletonAppointment() {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <Skeleton variant="avatar" />
          <div className="space-y-2 flex-1">
            <Skeleton variant="title" className="w-2/3" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
        </div>
        <Skeleton variant="badge" />
      </div>
      <div className="flex gap-2">
        <Skeleton variant="button" className="flex-1" />
        <Skeleton variant="button" className="flex-1" />
      </div>
    </div>
  );
}

export function SkeletonGroup() {
  return (
    <div className="bg-white rounded-xl shadow-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-gray-200 to-gray-300 animate-pulse" />
        <div className="space-y-1">
          <Skeleton variant="badge" className="w-16" />
          <Skeleton variant="badge" className="w-20" />
        </div>
      </div>
      <Skeleton variant="title" className="w-3/4" />
      <Skeleton variant="text" className="w-full" />
      <Skeleton variant="text" className="w-5/6" />
      <div className="flex gap-2">
        <Skeleton variant="badge" />
        <Skeleton variant="badge" />
        <Skeleton variant="badge" />
      </div>
      <Skeleton variant="button" className="w-full" />
    </div>
  );
}