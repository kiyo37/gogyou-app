"use client";

import { useEffect } from "react";
import { storeTokenFromHash } from "../../../lib/auth";

export default function CallbackPage() {
  useEffect(() => {
    storeTokenFromHash();
    window.location.href = "/history/";
  }, []);

  return <main className="container">ログイン処理中...</main>;
}
