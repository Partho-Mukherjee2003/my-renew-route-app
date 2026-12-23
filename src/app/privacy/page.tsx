
import LegalPage, { type LegalSection } from "@/Components/LegalPage";

const sections: LegalSection[] = [
  {
    id: "collect",
    title: "Information we collect",
    short: "Only what is needed for your account and pickups.",
    text: [
      "When you create an account, we collect your name, email address and phone number. If you sign in with Google, we receive basic profile details such as your name and email address.",
      "When you request a pickup, we collect your pickup address, selected waste categories, estimated quantities and any instructions you write.",
      "Payment information is processed by our payment gateway. We never store your card details.",
    ],
  },
  {
    id: "use",
    title: "How we use it",
    short: "To run your pickups, not for anything unrelated.",
    text: [
      "We use your information to arrange waste collection, assign an operator, calculate your payment, send pickup updates and improve our service.",
    ],
  },
  {
    id: "sharing",
    title: "Who sees it",
    short: "Only the people and services needed to do the job.",
    text: [
      "Your address and phone number are shared only with the operator assigned to your request. Admins can access account data to manage the platform.",
      "Service providers such as our payment gateway, image hosting provider and Google sign in process some data for us. Some of them may store it outside Bangladesh.",
    ],
  },
  {
    id: "uploads",
    title: "Photos and uploads",
    short: "Your photos are shown only where needed.",
    text: [
      "If you upload a photo of your waste or your profile, it is stored with our image hosting provider and shown only where needed for your request or profile.",
    ],
  },
  {
    id: "security",
    title: "Security and storage",
    short: "Access is limited by role.",
    text: [
      "Passwords are stored in a protected, hashed form. Customers see only their own records, operators see only assigned requests, and admins manage the platform.",
      "Your light or dark theme choice is saved in your browser.",
      "We keep your information while it is needed to provide the service or as the law requires. If a data breach happens, we will report it as the law requires.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    short: "You can see, correct or remove your data.",
    text: [
      "You can update your profile information from your dashboard at any time.",
      "You can ask us for a summary of the data we hold about you, ask us to correct it, withdraw your consent, or ask us to delete your account and personal data. Some records may need to be kept where the law requires it.",
      "Email support@renewroute.com and we will process your request.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    short: "We usually reply within two working days.",
    text: [
      "For any privacy question, email us at support@renewroute.com. We usually reply within two working days.",
    ],
  },
];

const PrivacyPage = () => (
  <LegalPage
    title={"Your data,"}
    accent={"handled with care."}
    intro={
      "What we collect, why we need it and what you can ask us to do with it."
    }
    sections={sections}
    other={{ href: "/terms", label: "Read terms and conditions" }}
  />
);

export default PrivacyPage;
