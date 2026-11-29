import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface RouterHistoryState {
  idx?: number;
}

function readHistoryIndex() {
  const state: RouterHistoryState | null = window.history.state;
  return state?.idx ?? 0;
}

export function useHistoryNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const index = readHistoryIndex();
  const highestIndexRef = useRef(index);
  const lastIndexRef = useRef(index);
  const pendingPopRef = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      pendingPopRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const current = readHistoryIndex();
    if (pendingPopRef.current) {
      pendingPopRef.current = false;
      highestIndexRef.current = Math.max(highestIndexRef.current, current);
    } else if (current !== lastIndexRef.current) {
      // Non-pop navigation (e.g. clicking a link) clears forward history stack.
      highestIndexRef.current = current;
    }
    lastIndexRef.current = current;
  }, [location.key]);

  const canGoBack = index > 0;
  const canGoForward =
    index < highestIndexRef.current && index < window.history.length - 1;

  const goBack = useCallback(() => {
    if (readHistoryIndex() > 0) navigate(-1);
  }, [navigate]);

  const goForward = useCallback(() => {
    const current = readHistoryIndex();
    if (
      current < highestIndexRef.current &&
      current < window.history.length - 1
    ) {
      navigate(1);
    }
  }, [navigate]);

  return { canGoBack, canGoForward, goBack, goForward };
}
