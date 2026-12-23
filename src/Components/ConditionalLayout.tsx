"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import NotificationBell from "./NotificationBell";

const ConditionalLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isDashboard =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/operator");

  if (isDashboard) {
    return (
      <>
        <div className="fixed top-4 right-4 z-50 sm:top-5 sm:right-6">
          <NotificationBell />
        </div>
        {children}
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
};

export default ConditionalLayout;
