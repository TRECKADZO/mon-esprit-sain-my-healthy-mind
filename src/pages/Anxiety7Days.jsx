import React from "react";
import JourneyRunner from "@/components/journey/JourneyRunner";
import { ANXIETY_JOURNEY } from "@/lib/anxiety7Days";

export default function Anxiety7Days() {
  return <JourneyRunner program={ANXIETY_JOURNEY} />;
}