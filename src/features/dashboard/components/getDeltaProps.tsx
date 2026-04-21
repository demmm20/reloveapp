import { BadgeColor } from "@/components/ui/badge/Badge";
import { MinusIcon, PlusIcon } from "lucide-react";


type DeltaProps = {
  badgeColor: BadgeColor;
  badgeIcon: React.ReactNode;
  delta: string;
};

export const getDeltaProps = (delta: number | null): DeltaProps => {
  if (delta === null) return { badgeColor: "warning", badgeIcon: <MinusIcon size={10} />, delta: "0%" };
  if (delta === 0) return { badgeColor: "warning", badgeIcon: <MinusIcon size={10} />, delta: "0%" };
  if (delta > 0) return { badgeColor: "success", badgeIcon: <PlusIcon size={10} />, delta: `+${delta}%` };
  return { badgeColor: "error", badgeIcon: <MinusIcon size={10} />, delta: `${Math.abs(delta)}%` };
};