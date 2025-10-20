import React, { useState } from "react";
import { Button } from "./ui/button";
import { Download, FileText } from "lucide-react";
import { API_BASE_URL } from "../config";
import { toast } from "sonner";

/**
 * TRIPMAVEN PDF Export Component
 * Generates and downloads professional trip PDFs
 */
export default function ExportPdfButton({ tripId, fileName = "tripmaven-trip.pdf" }) {
  const [loading, setLoading] = useState(false);

  const onExport = async () => {
    if (!tripId || loading) return;
    
    setLoading(true);
    toast.loading("Generating your professional trip PDF...", { id: "pdf-export" });
    
    try {
      const res = await fetch(`${API_BASE_URL}/trip/pdf/${tripId}`, {
        headers: { 
          Accept: "application/pdf",
          "Content-Type": "application/json"
        },
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || "Failed to generate PDF");
      }
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      
      toast.success("📄 Trip PDF downloaded successfully!", { id: "pdf-export" });
      
    } catch (error) {
      console.error("❌ TRIPMAVEN PDF Export Error:", error);
      toast.error(
        `Failed to export PDF: ${error.message}`, 
        { id: "pdf-export" }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      onClick={onExport} 
      disabled={!tripId || loading} 
      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 gap-2"
    >
      {loading ? (
        <>
          <FileText className="w-4 h-4 animate-pulse" />
          <span>Generating PDF...</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          <span>📄 Export PDF</span>
        </>
      )}
    </Button>
  );
}
