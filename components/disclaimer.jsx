"use client";

import { Card } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";

export const  Disclaimer = () => {
  const brandColors = getBrandColors();
  
  return (
    <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl mb-8">
      <div className="flex gap-3 items-start text-sm text-gray-600">
        <AlertCircle 
          className="mt-0.5 flex-shrink-0" 
          size={16} 
          style={{ color: brandColors.secondary }} 
        />
        <div>
          <p className="mb-2"><strong>Avis de non-responsabilité :</strong></p>
          <p className="mb-2">
            Cette analyse de peau par intelligence artificielle fournit uniquement des informations générales et 
            éducatives. Elle ne constitue pas un avis médical et ne remplace pas la consultation d'un professionnel 
            de la santé qualifié, comme un dermatologue.
          </p>
          <p className="mb-2">
            La précision de l'analyse peut varier en fonction de plusieurs facteurs, y compris la qualité de l'image, 
            l'éclairage et les conditions environnementales. Pour tout problème cutané persistant ou préoccupant, 
            veuillez consulter un médecin.
          </p>
          <p>
            Les recommandations de produits sont générées en fonction des résultats de l'analyse et ne garantissent 
            pas de résultats spécifiques pour votre peau.
          </p>
        </div>
      </div>
    </Card>
  );
}
