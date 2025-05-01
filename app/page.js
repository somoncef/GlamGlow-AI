"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getBrandConfig, getBrandColors } from "@/lib/brandConfig";
import UploadSection from "@/components/upload-section";
import ResultsSection from "@/components/results-section";
import ProductRecommendations from "@/components/product-recommendations";
import { Disclaimer } from "@/components/disclaimer";

export default function Home() {
  const brand = getBrandConfig();
  const brandColors = getBrandColors();
  const [analysisResults, setAnalysisResults] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  const handleAnalysisComplete = (results, originalImageUrl) => {
    setAnalysisResults(results);
    setImageUrl(originalImageUrl);
    console.log("Analysis Results in page.js:", results);
    // Scroll to results
    document
      .getElementById("results")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Préparer les données pour les recommandations de produits
  let conditions = null;
  let mainCondition = null;

  if (analysisResults?.detections && analysisResults.detections.length > 0) {
    // Grouper les détections par type et prendre le niveau de confiance le plus élevé pour chaque type
    const conditionMap = {};
    analysisResults.detections.forEach(detection => {
      const className = detection.class_name;
      if (!conditionMap[className] || detection.confidence > conditionMap[className]) {
        conditionMap[className] = detection.confidence;
      }
    });

    // Convertir en format pour les recommandations (top 3)
    conditions = Object.entries(conditionMap)
      .sort(([, valueA], [, valueB]) => valueB - valueA)
      .slice(0, 3)
      .reduce((obj, [key, value]) => {
        obj[key] = value * 100; // Convertir en pourcentage
        return obj;
      }, {});

    // La condition principale est celle avec la confiance la plus élevée
    const [topClass, _] = Object.entries(conditionMap)
      .sort(([, valueA], [, valueB]) => valueB - valueA)[0] || [];
      
    mainCondition = topClass;
  }

  return (
    <main className="w-full h-full flex flex-col items-center justify-center">
      <header className="text-center flex flex-col items-center mb-8 md:mb-10">
        <Link
          href={brand.mainWebsite}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src={brand.branding.logo}
            alt={`${brand.name} Logo`}
            width={200}
            height={100}
            style={{ height: "auto" }}
            priority
          />
        </Link>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
          Téléchargez une photo de votre visage pour recevoir une analyse
          personnalisée de votre peau et des recommandations de produits
        </p>
      </header>

      <UploadSection onAnalysisComplete={handleAnalysisComplete} />

      {analysisResults && (
        <div id="results" className="w-full max-w-4xl ">
          <ResultsSection
            results={analysisResults}
            imageUrl={imageUrl}
            key={JSON.stringify(analysisResults)} // Forcer le re-rendu si les résultats changent
          />
          <ProductRecommendations
            conditions={conditions}
            mainCondition={mainCondition}
          />
        </div>
      )}
      <Disclaimer />
      
      {/* Conditions d&apos;utilisation au bas de la page - version simplifiée */}
      <div className="w-full max-w-4xl mt-8 mb-10 border-t pt-6">
        <h3 className="text-xl font-bold mb-4 text-center" style={{ color: brandColors.primary }}>
          Conditions d&apos;Utilisation et Confidentialité
        </h3>
        
        <div className="bg-gray-50 p-6 rounded-lg border text-sm text-gray-700 max-h-64 overflow-y-auto">
          <p className="font-medium mb-4">En utilisant notre service d&apos;analyse de peau, vous acceptez les conditions suivantes:</p>
          
          <ul className="list-disc pl-5 space-y-2 mb-4">
            <li>
              <strong>Notre service n&apos;est pas un diagnostic médical</strong> et ne remplace pas la consultation d&apos;un professionnel de santé.
            </li>
            <li>
              Les images téléchargées sont analysées par notre système et peuvent être conservées jusqu&apos;à 12 mois pour améliorer notre service.
            </li>
            <li>
              Vos données sont traitées de manière confidentielle et ne sont pas partagées avec des tiers sans votre consentement.
            </li>
            <li>
              Notre analyse peut comporter des erreurs ou des imprécisions; nous ne garantissons pas la précision à 100%.
            </li>
          </ul>
          
          <p className="mt-4 text-xs text-gray-500">
            Pour consulter nos conditions d&apos;utilisation complètes, veuillez contacter glamflowskincare@gmail.com
          </p>
        </div>
      </div>
    </main>
  );
}
