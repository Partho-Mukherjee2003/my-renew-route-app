"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Notification = {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

const NotificationBell = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiFetch("/api/notifications");
      const data = await res.json();
      if (res.ok) setNotifications(data);
    } catch {
      // silently ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/notifications")
      .then(async (res) => {
        const data = await res.json();
        return res.ok ? data : [];
      })
      .then((data) => {
        if (!ignore) setNotifications(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    const interval = setInterval(() => {
      apiFetch("/api/notifications")
        .then(async (res) => {
          const data = await res.json();
          if (res.ok) setNotifications(data);
        })
        .catch(() => {});
    }, 30000);

    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const unread = notifications.filter((n) => !n.isRead).length;

  const markRead = async (notification: Notification) => {
    if (notification.isRead) return;
    setNotifications((prev) =>
      prev.map((n) =>
        n._id === notification._id ? { ...n, isRead: true } : n,
      ),
    );
    try {
      await apiFetch(`/api/notifications/${notification._id}/read`, {
        method: "PATCH",
      });
    } catch {
      await loadNotifications();
    }
  };

  const markAllRead = async () => {
    const unreadList = notifications.filter((n) => !n.isRead);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await Promise.all(
        unreadList.map((n) =>
          apiFetch(`/api/notifications/${n._id}/read`, { method: "PATCH" }),
        ),
      );
    } catch {
      await loadNotifications();
    }
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#7A3E26] shadow-sm transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#2B1B14] dark:text-[#DFBFA0] dark:hover:bg-[#4A3328]"
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0C45B0] px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-[70] mt-3 w-[min(92vw,380px)] animate-[fadeUp_0.3s_ease_both] overflow-hidden rounded-3xl border border-[#E7D8C8] bg-white shadow-xl dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <div className="flex items-center justify-between border-b border-[#E7D8C8] px-5 py-4 dark:border-[#4A3328]">
            <h2 className="font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
              Notifications
            </h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF]"
              >
                <CheckCheck size={16} aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
                  />
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => markRead(notification)}
                  className={`block w-full cursor-pointer border-b border-[#F7EFE6] px-5 py-4 text-left transition-colors duration-200 last:border-0 hover:bg-[#F7EFE6] dark:border-[#201511] dark:hover:bg-[#201511] ${
                    notification.isRead ? "opacity-70" : ""
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    {!notification.isRead && (
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0C45B0]" />
                    )}
                    <span className="min-w-0">
                      <span className="block font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        {notification.title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-xs text-[#6B5D54]/80 dark:text-[#CBB8A6]/80">
                        {new Date(notification.createdAt).toLocaleString()}
                      </span>
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
