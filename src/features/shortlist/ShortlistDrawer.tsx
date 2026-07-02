import { AnimatePresence, motion } from "framer-motion";
import { X, Users } from "lucide-react";
import { useShortlistStore } from "@/store/useShortlistStore";
import { ShortlistItem } from "./ShortlistItem";

export function ShortlistDrawer() {
  const { profiles, isOpen, closeDrawer, removeProfile } = useShortlistStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/30 z-40"
            aria-hidden="true"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Shortlist"
            aria-modal="true"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-4 border-b">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-violet-600" />
                <h2 className="font-semibold text-gray-900">Shortlist</h2>
                <span className="ml-1 bg-violet-100 text-violet-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {profiles.length}
                </span>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Close shortlist"
                className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {profiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                  <Users size={40} strokeWidth={1} />
                  <p className="text-sm text-center">
                    No influencers added yet.
                    <br />
                    Click "Add" on any profile.
                  </p>
                </div>
              ) : (
                <ul role="list" className="space-y-1">
                  {profiles.map((profile) => (
                    <li key={profile.user_id}>
                      <ShortlistItem profile={profile} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {profiles.length > 0 && (
              <div className="border-t p-4">
                <button
                  onClick={() =>
                    profiles.forEach((p) => removeProfile(p.user_id))
                  }
                  className="w-full text-sm text-red-500 hover:text-red-700 py-2"
                >
                  Clear all
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
