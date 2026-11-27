import React from "react";
import JourneyRunner from "@/components/journey/JourneyRunner";
import { NEGATIVE_THOUGHTS_JOURNEY } from "@/lib/negativeThoughts7Days";

export default function PenseesNegatives7Days() {
  return <JourneyRunner program={NEGATIVE_THOUGHTS_JOURNEY} />;
}