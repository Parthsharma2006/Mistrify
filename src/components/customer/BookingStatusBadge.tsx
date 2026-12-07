import React from "react";
import { Badge } from "@/components/ui/Badge";
import type { BookingStatus } from "@/types";

export function BookingStatusBadge({ status }: { status: BookingStatus | string }) {
  switch (status) {
    case "PENDING":
      return <Badge variant="warning">Awaiting Master</Badge>;
    case "ACCEPTED":
      return <Badge variant="purple">Confirmed</Badge>;
    case "COMPLETED":
      return <Badge variant="success">Completed</Badge>;
    case "CANCELLED":
      return <Badge variant="neutral">Cancelled</Badge>;
    case "DECLINED":
      return <Badge variant="error">Unavailable</Badge>;
    default:
      return <Badge variant="neutral">{status}</Badge>;
  }
}
