// src/components/header/UserDropdown.tsx
import { useEffect, useRef, useState } from "react";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";

// Accept optional text so we can pass undefined safely
function LetterAvatar({ text = "" }: { text?: string }) {
  const match = (text || "").match(/[A-Za-z0-9]/);
  const letter = (match ? match[0] : "?").toUpperCase();
  return (
    <div className="h-11 w-11 rounded-full bg-gray-200 dark:bg-gray-700 grid place-items-center">
      <span className="font-semibold text-gray-700 dark:text-gray-200">
        {letter}
      </span>
    </div>
  );
}

export default function UserDropdown() {
  const { user, loading } = useCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  function toggleDropdown() {
    setIsOpen((v) => !v);
  }
  function closeDropdown() {
    setIsOpen(false);
  }

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setIsOpen(false);
    }
    if (isOpen) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [isOpen]);

  // Keep it possibly undefined — no human-visible fallback
  const displayName = user?.displayName;
  const photoUrl = user?.photoUrl || "";
  const isAdmin = (user?.roles || []).some((r) =>
    ["admin", "superadmin", "owner"].includes(r)
  );

  const handleSignOut = async () => {
    try {
      // optionally call your /api/auth/logout here
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      navigate("/signin");
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleDropdown}
        className="flex items-center text-gray-700 dropdown-toggle dark:text-gray-400"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <span className="mr-3 overflow-hidden rounded-full h-11 w-11">
          {!loading && photoUrl && imgOk ? (
            <img
              src={photoUrl}
              alt={displayName ?? ""}
              className="h-11 w-11 object-cover"
              onError={() => setImgOk(false)}
            />
          ) : !loading ? (
            <LetterAvatar text={displayName} />
          ) : (
            <div className="h-11 w-11 rounded-full bg-gray-200 animate-pulse" />
          )}
        </span>

        <span className="block mr-1 font-medium text-theme-sm">
          {loading ? (
            <span className="inline-block h-4 w-20 bg-gray-200 rounded animate-pulse" />
          ) : (
            displayName /* will render nothing if undefined, as requested */
          )}
        </span>

        <svg
          className={`stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        <div>
          <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
            {displayName}
          </span>
          <span className="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
            {user?.email || user?.phoneE164 || ""}
          </span>
        </div>

        <ul className="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/profile"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              Edit profile
            </DropdownItem>
          </li>
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/account"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              Account settings
            </DropdownItem>
          </li>
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/support"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              Support
            </DropdownItem>
          </li>
          {isAdmin && (
            <li>
              <DropdownItem
                onItemClick={closeDropdown}
                tag="a"
                to="/admin"
                className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Admin console
              </DropdownItem>
            </li>
          )}
        </ul>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 w-full text-left"
        >
          Sign out
        </button>
      </Dropdown>
    </div>
  );
}
