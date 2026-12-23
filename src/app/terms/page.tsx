import LegalPage, { type LegalSection } from "@/Components/LegalPage";

const sections: LegalSection[] = [
  {
    id: "service",
    title: "The service",
    short:
      "We collect your waste in Dhaka and send it for recycling or safe disposal.",
    text: [
      "RenewRoute collects household and business waste from active service areas in Dhaka and sends it for recycling or safe disposal.",
      "A pickup request is confirmed only after an admin approves it and assigns an operator.",
    ],
  },
  {
    id: "account",
    title: "Your account",
    short: "Keep your password safe and your details correct.",
    text: [
      "You are responsible for keeping your account password safe and for the accuracy of the information you provide.",
      "Public registration creates a customer account. Operator and admin accounts are created only by RenewRoute.",
      "If you are under 18, please use RenewRoute only with the consent of a parent or legal guardian.",
    ],
  },
  {
    id: "pricing",
    title: "Pricing and payment",
    short: "You pay online for the actual weight collected.",
    text: [
      "Prices are shown per kilogram for each waste category. The estimated amount in your request is based on your estimated quantity.",
      "The final amount is calculated from the actual weight measured at collection, using the price saved in your request. Payment is completed online through our payment gateway.",
    ],
  },
  {
    id: "pickup",
    title: "Pickup rules",
    short: "Keep waste ready, sorted where possible, and as you described it.",
    text: [
      "Please keep your waste ready at the agreed time and separate categories where possible.",
      "We may refuse waste that is hazardous, mixed with medical waste, or different from what was described in the request.",
    ],
  },
  {
    id: "cancellation",
    title: "Cancellation",
    short: "Cancel any time before collection, not after.",
    text: [
      "You can cancel a request from your dashboard before collection. Once waste has been collected and weighed, the request cannot be cancelled.",
    ],
  },
  {
    id: "conduct",
    title: "Fair use",
    short: "Be honest with requests and respectful to our team.",
    text: [
      "Do not send false requests, use another person's account or try to disrupt the service.",
      "Please treat operators with respect. We may suspend an account that is misused.",
    ],
  },
  {
    id: "problems",
    title: "If something goes wrong",
    short: "Tell us, and we will look into it.",
    text: [
      "If you disagree with a weight or a charge, or were unhappy with a pickup, email support@renewroute.com with your request details.",
      "Nothing in these terms takes away rights you have under the laws of Bangladesh, which apply to these terms.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    short: "Terms may change as the service grows.",
    text: [
      "We may update these terms as the service grows. Continued use of RenewRoute after an update means you accept the new terms.",
      "Questions: support@renewroute.com.",
    ],
  },
];

const TermsPage = () => (
  <LegalPage
    title={"Simple rules,"}
    accent={"clear service."}
    intro={
      "The terms for using RenewRoute, written so you can actually read them."
    }
    sections={sections}
    other={{ href: "/privacy", label: "Read privacy policy" }}
  />
);

export default TermsPage;
