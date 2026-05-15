import { useCallback, useEffect, useState } from "react";

export const useRowActionMenu = <TId extends number | string>() => {
  const [openId, setOpenId] = useState<TId | null>(null);

  useEffect(() => {
    if (openId === null) {
      return;
    }

    const closeMenu = () => setOpenId(null);

    window.addEventListener("click", closeMenu);

    return () => {
      window.removeEventListener("click", closeMenu);
    };
  }, [openId]);

  const closeMenu = useCallback(() => {
    setOpenId(null);
  }, []);

  const toggleMenu = useCallback((id: TId) => {
    setOpenId((currentId) => (currentId === id ? null : id));
  }, []);

  return {
    closeMenu,
    openId,
    setOpenId,
    toggleMenu,
  };
};
