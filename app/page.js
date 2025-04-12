"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getBrandConfig } from "@/lib/brandConfig";
import UploadSection from "@/components/upload-section";
import ResultsSection from "@/components/results-section";
import ProductRecommendations from "@/components/product-recommendations";
import { Disclaimer } from "@/components/disclaimer";

export default function Home() {
  const brand = getBrandConfig();
  const [analysisResults, setAnalysisResults] = useState(null);

  const handleAnalysisComplete = (results) => {
    setAnalysisResults(results);
    console.log("Analysis Results in page.js:", results);
    // Scroll to results
    document
      .getElementById("results")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Extract top conditions for product recommendations
  let conditions = null;
  let mainCondition = null;
  
  if (analysisResults?.skin_disease?.probabilities) {
    // Get the top 3 conditions by probability
    conditions = Object.entries(analysisResults.skin_disease.probabilities)
      .sort(([, valueA], [, valueB]) => valueB - valueA)
      .slice(0, 3)
      .reduce((obj, [key, value]) => {
        obj[key] = value;
        return obj;
      }, {});
      
    // Main condition is the one with highest probability
    mainCondition = analysisResults.skin_disease.prediction;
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
            style={{ height: "auto" }} // Add this to maintain aspect ratio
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
            key={JSON.stringify(analysisResults)} // Adding a key to force re-render
          />
          <ProductRecommendations 
            conditions={conditions}
            mainCondition={mainCondition}
          />
        </div>
      )}
      {/* <Disclaimer /> */}
    </main>
  );
}
