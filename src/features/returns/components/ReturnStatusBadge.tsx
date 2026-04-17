import Badge from "@/components/ui/badge/Badge";
import { RETURN_STATUS_META } from "../constants";
import type { ReturnStatusValue } from "../types";

interface Props {
  status: ReturnStatusValue;
  size?: "sm" | "md";
}

export default function ReturnStatusBadge({ status, size = "sm" }: Props) {
  const meta = RETURN_STATUS_META[status];
  if (!meta) {
    return (
      <Badge size={size} color="light">
        {status}
      </Badge>
    );
  }
  return (
    <Badge size={size} color={meta.color}>
      {meta.label}
    </Badge>
  );
}
