import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { SITE } from "@/data/site";

export default function WhatsAppButton() {
  return (
    <motion.a
      href={`https://wa.me/${SITE.whatsapp}`}
      aria-label="Chat with us on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] hover:bg-[#20BA5A] rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </motion.a>
  );
}
