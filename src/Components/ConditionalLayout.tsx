"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import NotificationBell from "./NotificationBell";
import AiChatbot from "./AiChatbot";

const ConditionalLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isDashboard =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/operator");

  if (isDashboard) {
    return (
      <>
        <div className="fixed top-3 right-16 z-50 lg:top-5 lg:right-6">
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
      <AiChatbot />
    </>
  );
};

export default ConditionalLayout;
