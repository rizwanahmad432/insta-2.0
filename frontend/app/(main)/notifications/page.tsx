"use client";

import React from "react";
import { NotificationsList } from "@/components/notifications/notifications-list";

export default function NotificationsPage() {
  return (
    <div className="px-8 py-6 max-w-2xl">
      <NotificationsList />
    </div>
  );
}
