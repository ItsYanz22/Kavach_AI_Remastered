/**
 * Kavach AI Remastered — SignupPage tombstone
 * F4 / Design Phase: "Quiet Armor"
 *
 * Kavach uses anonymous-first auth with optional Google link.
 * There is no "sign up" flow — this page redirects to the account link screen.
 */

import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SignupPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "var(--ink-0)", color: "var(--text-2)" }}
    >
      <span className="font-mono text-xs uppercase tracking-widest animate-pulse">
        Redirecting…
      </span>
    </div>
  );
};

export default SignupPage;
