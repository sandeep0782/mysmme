"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { toggleLoginDialog } from "@/store/slice/userSlice";

const POPUP_DELAY = 20_000;
const SESSION_KEY = "mysmme-auto-login-shown";

export default function AutoLoginPopup() {
  const dispatch = useDispatch();

  const isLoggedIn = useSelector((state: RootState) => state.user.isLoggedIn);

  const isLoginOpen = useSelector(
    (state: RootState) => state.user.isLoadingDialogOpen,
  );

  useEffect(() => {
    if (isLoggedIn || isLoginOpen) return;

    if (sessionStorage.getItem(SESSION_KEY) === "true") {
      return;
    }

    const timer = window.setTimeout(() => {
      // Do not automatically open a second login dialog.
      if (sessionStorage.getItem(SESSION_KEY) === "true") {
        return;
      }

      sessionStorage.setItem(SESSION_KEY, "true");
      dispatch(toggleLoginDialog());
    }, POPUP_DELAY);

    return () => window.clearTimeout(timer);
  }, [isLoggedIn, isLoginOpen, dispatch]);

  return null;
}
