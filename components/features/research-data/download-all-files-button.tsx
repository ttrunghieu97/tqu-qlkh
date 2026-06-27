"use client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DownloadAllFileButton() {
  const handleDownload = () => {
    window.open("/api/research/files/archive", "_blank");
  };

  return (
    <Button
      onClick={handleDownload}
      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-300 disabled:to-slate-400 shadow-lg transition-all duration-200 whitespace-nowrap"
    >
      <Download className="h-4 w-4 mr-1" />
      Tải minh chứng (.zip)
    </Button>
  );
}
