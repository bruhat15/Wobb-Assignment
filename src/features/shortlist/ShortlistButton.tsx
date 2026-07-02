import { Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useShortlistStore } from "@/store/useShortlistStore";

export function ShortlistButton() {
  const { profiles, toggleDrawer } = useShortlistStore();
  const count = profiles.length;

  return (
    <button
      onClick={toggleDrawer}
      aria-label={`Open shortlist (${count} profiles)`}
      className="relative flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition-colors shadow-md"
    >
      <Users size={16} />
      <span className="text-sm font-medium">Shortlist</span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key="badge"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
