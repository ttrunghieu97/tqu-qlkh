"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Lỗi hệ thống:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-200 py-12 px-4">
      <div className="text-center bg-white p-10 rounded-xl shadow-lg border border-slate-400 max-w-md" role="alert">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-6 border border-red-300">
          <AlertTriangle className="h-8 w-8 text-red-700" />
        </div>
        <h1 className="text-2xl font-bold text-slate-950 mb-3 uppercase tracking-tight">
          Đã xảy ra lỗi hệ thống
        </h1>
        <p className="text-slate-700 font-semibold mb-6">
          Hệ thống đang gặp sự cố. Vui lòng thử lại sau.
        </p>
        <div className="flex gap-3 justify-center">
          <Button
            onClick={reset}
            variant="default"
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Thử lại
          </Button>
          <Button asChild variant="outline" className="border-slate-400 text-slate-950 font-bold bg-white hover:bg-slate-50">
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Về trang chủ
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
