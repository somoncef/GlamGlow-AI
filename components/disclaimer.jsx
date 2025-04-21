"use client";

import { AlertCircle } from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";

export const Disclaimer = () => {
  const brandColors = getBrandColors();
  
  return (
    <div className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-md p-2.5 mb-4 flex items-start gap-2">
      <AlertCircle 
        size={14} 
        className="flex-shrink-0 mt-0.5"
        style={{ color: brandColors.secondary }} 
      />
      <p className="leading-tight">
        <span className="font-medium">Note:</span> Cette analyse ne constitue pas un diagnostic médical. Pour tout problème persistant, consultez un dermatologue.
      </p>
    </div>
  );
}
