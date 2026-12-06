"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useMemo, useState } from "react";

// Dialog code is only downloaded the first time someone opens it.
const ContactDialogPanel = dynamic(() => import("./contact-dialog-panel"));

const ContactDialogContext = createContext<{ open: () => void }>({
  open: () => {},
});

export const useContactDialog = () => useContext(ContactDialogContext);

/** Owns the open state of the "Let's talk" dialog and lazy-mounts it on first use. */
export function ContactDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const value = useMemo(
    () => ({
      open: () => {
        setEverOpened(true);
        setIsOpen(true);
      },
    }),
    [],
  );

  return (
    <ContactDialogContext value={value}>
      {children}
      {everOpened && (
        <ContactDialogPanel open={isOpen} onOpenChange={setIsOpen} />
      )}
    </ContactDialogContext>
  );
}
