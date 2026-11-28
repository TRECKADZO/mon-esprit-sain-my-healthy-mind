import React from "react";
import JourneyRunner from "@/components/journey/JourneyRunner";
import { ACT_JOURNEY } from "@/lib/act7Days";

export default function Act7Days() {
  return <JourneyRunner program={ACT_JOURNEY} />;
}