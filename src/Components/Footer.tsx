// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowRight,
//   ArrowUp,
//   Check,
//   ChevronRight,
//   Clock,
//   Mail,
//   MapPin,
//   Phone,
// } from "lucide-react";

// const quickLinks = [
//   { name: "Home", href: "/" },
//   { name: "About Us", href: "/about" },
//   { name: "Services", href: "/services" },
//   { name: "Categories", href: "/waste-categories" },
//   { name: "Login", href: "/login" },
//   { name: "Register", href: "/register" },
// ];

// const categoryLinks = [
//   "Plastic Waste",
//   "Paper & Cardboard",
//   "Glass Waste",
//   "Metal Waste",
//   "E-Waste",
//   "Organic Waste",
// ];

// const Logo = () => {
//   return (
//     <svg
//       viewBox="0 0 48 48"
//       className="h-11 w-11 shrink-0"
//       role="img"
//       aria-label="RenewRoute logo"
//     >
//       <rect x="2" y="2" width="44" height="44" rx="14" fill="#F7EFE6" />
//       <path
//         className="route-line"
//         d="M11 35 C17 35 17 25 24 25 C30 25 31 18 36 15"
//         fill="none"
//         stroke="#7A3E26"
//         strokeWidth="3"
//         strokeLinecap="round"
//         strokeDasharray="0.1 6"
//       />
//       <circle
//         cx="11"
//         cy="35"
//         r="3.5"
//         fill="#DFBFA0"
//         stroke="#0C45B0"
//         strokeWidth="2"
//       />
//       <path
//         d="M13 15 C16 10 21 9 25 9 C25 14 22 18 17 18 C15 18 13 17 13 15 Z"
//         fill="#DFBFA0"
//       />
//       <path
//         d="M13 15 C16 13 20 11 24 10"
//         fill="none"
//         stroke="#7A3E26"
//         strokeWidth="1.6"
//         strokeLinecap="round"
//       />
//       <path
//         d="M37 6 C41 6 44 9 44 13 C44 18 37 23 37 23 C37 23 30 18 30 13 C30 9 33 6 37 6 Z"
//         fill="#0C45B0"
//         stroke="#F7EFE6"
//         strokeWidth="1.6"
//       />
//       <circle cx="37" cy="13" r="2.6" fill="#F7EFE6" />
//     </svg>
//   );
// };

// const XIcon = () => {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       className="h-[17px] w-[17px] fill-current"
//       aria-hidden="true"
//     >
//       <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
//     </svg>
//   );
// };

// const FacebookIcon = () => {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       className="h-[18px] w-[18px] fill-current"
//       aria-hidden="true"
//     >
//       <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z" />
//     </svg>
//   );
// };

// const InstagramIcon = () => {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       className="h-[18px] w-[18px]"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       aria-hidden="true"
//     >
//       <rect x="3" y="3" width="18" height="18" rx="5" />
//       <circle cx="12" cy="12" r="4" />
//       <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
//     </svg>
//   );
// };

// const LinkedinIcon = () => {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       className="h-[17px] w-[17px] fill-current"
//       aria-hidden="true"
//     >
//       <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.09h4.56V23H.22V8.09zM8.34 8.09h4.37v2.04h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 7v8.24h-4.55v-7.3c0-1.74-.03-3.98-2.43-3.98-2.43 0-2.8 1.9-2.8 3.86V23H8.34V8.09z" />
//     </svg>
//   );
// };

// const YoutubeIcon = () => {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       className="h-[19px] w-[19px]"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       aria-hidden="true"
//     >
//       <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
//       <path d="M10.5 9.8v4.4L14.5 12z" fill="currentColor" stroke="none" />
//     </svg>
//   );
// };

// const Footer = () => {
//   const [email, setEmail] = useState("");
//   const [subscribed, setSubscribed] = useState(false);
//   const [year, setYear] = useState(2026);

//   useEffect(() => {
//     setYear(new Date().getFullYear());
//   }, []);

//   const handleSubscribe = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (email.includes("@")) {
//       setSubscribed(true);
//       setEmail("");
//     }
//   };

//   const socialLinks = [
//     { name: "Facebook", href: "#", icon: <FacebookIcon /> },
//     { name: "Instagram", href: "#", icon: <InstagramIcon /> },
//     { name: "X", href: "#", icon: <XIcon /> },
//     { name: "LinkedIn", href: "#", icon: <LinkedinIcon /> },
//     { name: "YouTube", href: "#", icon: <YoutubeIcon /> },
//   ];

//   return (
//     <footer className="bg-[#7A3E26] text-[#F7EFE6] dark:bg-[#201511]">
//       <div className="flex h-[3px]" aria-hidden="true">
//         <span className="w-1/2 bg-[#DFBFA0]" />
//         <span className="w-[30%] bg-[#7A3E26]" />
//         <span className="w-[20%] bg-[#0C45B0]" />
//       </div>

//       <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//         <div className="flex flex-col items-start justify-between gap-5 border-b border-white/15 py-10 md:flex-row md:items-center">
//           <div>
//             <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
//               Ready to keep your area clean?
//             </h2>
//             <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#F7EFE6]/80">
//               Request a waste pickup from your home or business. We collect,
//               sort and recycle it in a safe and responsible way.
//             </p>
//           </div>
//           <Link
//             href="/register"
//             className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#0C45B0] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#DFBFA0] hover:text-[#2B211C]"
//           >
//             Request Waste Pickup
//             <ArrowRight size={17} />
//           </Link>
//         </div>

//         <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
//           <div>
//             <Link href="/" className="flex cursor-pointer items-center gap-3">
//               <Logo />
//               <span className="leading-tight">
//                 <span className="block text-xl font-bold tracking-tight">
//                   <span className="text-[#F7EFE6]">Renew</span>
//                   <span className="text-[#DFBFA0]">Route</span>
//                 </span>
//                 <span className="block text-[11px] font-medium tracking-wide text-[#F7EFE6]/70">
//                   Waste Collection &amp; Recycling
//                 </span>
//               </span>
//             </Link>

//             <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#F7EFE6]/80">
//               RenewRoute helps households and businesses dispose of waste in a
//               clean, safe and responsible way, turning recyclable waste into new
//               resources for a greener Bangladesh.
//             </p>

//             <div className="mt-6 flex items-center gap-3">
//               {socialLinks.map((social) => (
//                 <a
//                   key={social.name}
//                   href={social.href}
//                   aria-label={social.name}
//                   className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F7EFE6] transition-colors duration-200 hover:border-[#DFBFA0] hover:bg-[#DFBFA0] hover:text-[#7A3E26]"
//                 >
//                   {social.icon}
//                 </a>
//               ))}
//             </div>
//           </div>

//           <div>
//             <h3 className="text-base font-semibold">Quick Links</h3>
//             <span className="mt-2 block h-[2px] w-10 rounded-full bg-[#DFBFA0]" />
//             <ul className="mt-5 space-y-3">
//               {quickLinks.map((link) => (
//                 <li key={link.href}>
//                   <Link
//                     href={link.href}
//                     className="group inline-flex cursor-pointer items-center gap-1 text-[15px] text-[#F7EFE6]/80 transition-colors duration-200 hover:text-white"
//                   >
//                     <ChevronRight
//                       size={15}
//                       className="text-[#DFBFA0] transition-transform duration-200 group-hover:translate-x-0.5"
//                     />
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div>
//             <h3 className="text-base font-semibold">Waste Categories</h3>
//             <span className="mt-2 block h-[2px] w-10 rounded-full bg-[#DFBFA0]" />
//             <ul className="mt-5 space-y-3">
//               {categoryLinks.map((category) => (
//                 <li key={category}>
//                   <Link
//                     href="/waste-categories"
//                     className="group inline-flex cursor-pointer items-center gap-1 text-[15px] text-[#F7EFE6]/80 transition-colors duration-200 hover:text-white"
//                   >
//                     <ChevronRight
//                       size={15}
//                       className="text-[#DFBFA0] transition-transform duration-200 group-hover:translate-x-0.5"
//                     />
//                     {category}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div>
//             <h3 className="text-base font-semibold">Contact Us</h3>
//             <span className="mt-2 block h-[2px] w-10 rounded-full bg-[#DFBFA0]" />

//             <ul className="mt-5 space-y-4 text-[15px] text-[#F7EFE6]/80">
//               <li className="flex items-start gap-3">
//                 <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#DFBFA0]">
//                   <MapPin size={17} />
//                 </span>
//                 <span>Dhaka, Bangladesh</span>
//               </li>
//               <li className="flex items-start gap-3">
//                 <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#DFBFA0]">
//                   <Mail size={17} />
//                 </span>
//                 <a
//                   href="mailto:support@renewroute.com"
//                   className="cursor-pointer transition-colors duration-200 hover:text-white"
//                 >
//                   support@renewroute.com
//                 </a>
//               </li>
//               <li className="flex items-start gap-3">
//                 <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#DFBFA0]">
//                   <Phone size={17} />
//                 </span>
//                 <a
//                   href="tel:+8801XXXXXXXXX"
//                   className="cursor-pointer transition-colors duration-200 hover:text-white"
//                 >
//                   +880 1XXX-XXXXXX
//                 </a>
//               </li>
//               <li className="flex items-start gap-3">
//                 <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#DFBFA0]">
//                   <Clock size={17} />
//                 </span>
//                 <span>Saturday – Thursday, 8:00 AM – 8:00 PM</span>
//               </li>
//             </ul>

//             <p className="mt-6 text-sm font-medium text-[#F7EFE6]">
//               Get recycling tips in your inbox
//             </p>
//             {subscribed ? (
//               <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2.5 text-sm text-[#DFBFA0]">
//                 <Check size={16} />
//                 Thanks for subscribing.
//               </p>
//             ) : (
//               <form
//                 onSubmit={handleSubscribe}
//                 className="mt-3 flex overflow-hidden rounded-lg border border-white/20 bg-white/10 focus-within:border-[#DFBFA0]"
//               >
//                 <input
//                   type="email"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Your email address"
//                   className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#F7EFE6]/50"
//                 />
//                 <button
//                   type="submit"
//                   className="shrink-0 cursor-pointer bg-[#0C45B0] px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#DFBFA0] hover:text-[#2B211C]"
//                 >
//                   Subscribe
//                 </button>
//               </form>
//             )}
//           </div>
//         </div>

//         <div className="flex flex-col items-center justify-between gap-4 border-t border-white/15 py-6 text-sm text-[#F7EFE6]/70 md:flex-row">
//           <p>© {year} RenewRoute. All rights reserved.</p>

//           <div className="flex items-center gap-6">
//             <Link
//               href="/privacy-policy"
//               className="cursor-pointer transition-colors duration-200 hover:text-white"
//             >
//               Privacy Policy
//             </Link>
//             <Link
//               href="/terms-and-conditions"
//               className="cursor-pointer transition-colors duration-200 hover:text-white"
//             >
//               Terms and Conditions
//             </Link>
//             <button
//               type="button"
//               onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
//               aria-label="Back to top"
//               className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F7EFE6] transition-colors duration-200 hover:border-[#DFBFA0] hover:bg-[#DFBFA0] hover:text-[#7A3E26]"
//             >
//               <ArrowUp size={17} />
//             </button>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;
