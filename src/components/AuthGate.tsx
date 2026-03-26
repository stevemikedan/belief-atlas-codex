import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useMe } from "../hooks/useBeliefAtlas";
import { ApiError } from "../lib/api";
import { ErrorState, LoadingState } from "./QueryStates";

type AuthGateProps = {
  children: ReactNode;
  mode: "protected" | "guest";
};

export function AuthGate({ children, mode }: AuthGateProps) {
  const location = useLocation();
  const me = useMe();
  const isUnauthorized = me.error instanceof ApiError && me.error.status === 401;

  if (me.isLoading) {
    return (
      <LoadingState
        title={mode === "protected" ? "Checking your session" : "Checking account status"}
        description="Belief Atlas is verifying your session."
      />
    );
  }

  if (me.isError && isUnauthorized && mode === "protected") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (me.isError && isUnauthorized && mode === "guest") {
    return <>{children}</>;
  }

  if (me.isError) {
    return (
      <ErrorState
        title="Session check failed"
        description="Reload and try again if you expected to already be signed in."
      />
    );
  }

  if (mode === "protected" && !me.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (mode === "guest" && me.data) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
