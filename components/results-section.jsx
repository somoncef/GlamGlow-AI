"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Sparkles, Check } from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";

export default function ResultsSection({ results }) {
  const [showAllProbabilities, setShowAllProbabilities] = useState(false);
  const brandColors = getBrandColors();

  useEffect(() => {
    console.log("Results in results-section:", results);
  }, [results]);

  if (!results) return null;

  // Extract top 3 skin conditions based on probability
  const topConditions = Object.entries(results.skin_disease.probabilities)
    .sort(([, valueA], [, valueB]) => valueB - valueA)
    .slice(0, 3)
    .reduce((obj, [key, value]) => {
      obj[key] = value;
      return obj;
    }, {});

  // Pass these conditions to ProductRecommendations via a DOM attribute
  useEffect(() => {
    const resultsSectionEl = document.getElementById('results-section');
    if (resultsSectionEl) {
      resultsSectionEl.setAttribute('data-conditions', JSON.stringify(topConditions));
    }
  }, [results]);

  const getProgressColor = (probability) => {
    if (probability > 20) return "bg-red-400";
    if (probability > 10) return "bg-orange-400";
    if (probability > 5) return "bg-yellow-400";
    return "bg-green-400";
  };

  const renderProbabilityBars = (probabilities) => {
    // Sort probabilities by value (highest first)
    const sortedProbabilities = Object.entries(probabilities).sort(
      (a, b) => b[1] - a[1]
    );
    // Determine which entries to show
    const entriesToShow = showAllProbabilities
      ? sortedProbabilities
      : sortedProbabilities.slice(0, 8);

    // Check if there are more entries to show
    const hasMoreEntries = sortedProbabilities.length > 8;

    return (
      <>
        {entriesToShow.map(([type, probability]) => (
          <div key={type} className="space-y-1">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-gray-700">{type}</span>
              <span className="text-gray-500">{probability.toFixed(2)}%</span>
            </div>
            <Progress
              value={probability}
              max={100}
              className="h-2 bg-gray-100"
              indicatorClassName={getProgressColor(probability)}
            />
          </div>
        ))}

        {hasMoreEntries && (
          <button
            onClick={() => setShowAllProbabilities(!showAllProbabilities)}
            className="mt-4 text-sm font-medium text-center w-full py-2 px-4 shadow  border-2 rounded-lg transition-all text-gray-800 hover:text-gray-600"
            style={{
              backgroundColor: `${brandColors.primary}80`,
              borderColor: `${brandColors.secondary}80`,
            }}
          >
            {showAllProbabilities
              ? "Afficher moins"
              : "Afficher plus de détails"}
          </button>
        )}
      </>
    );
  };

  return (
    <section id="results-section" className="mb-8 md:mb-10">
      <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
        <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-center">
          Résultats de Votre Analyse Cutanée
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 sm:mb-8">
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">
              Problèmes de Peau Détectés
              <span className="block text-sm font-normal mt-1">
                Condition principale:{" "}
                <span
                  style={{ color: brandColors.primary }}
                  className="font-bold text-xl"
                >
                  {results.skin_disease.prediction}
                </span>{" "}
                ({results.skin_disease.confidence.toFixed(2)}%)
              </span>
            </h3>

            {renderProbabilityBars(results.skin_disease.probabilities)}
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">
              Analyse Détaillée
            </h3>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="interpretation">
                <AccordionTrigger
                  className="py-2 sm:py-3"
                  style={{
                    color: brandColors.primary,
                    "&:hover": { color: brandColors.secondary },
                  }}
                >
                  Interprétation
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm">
                  <p className="text-gray-600">
                    {results.ai_analysis.interpretation ||
                      "Aucune interprétation disponible"}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="advice">
                <AccordionTrigger
                  className="py-2 sm:py-3"
                  style={{
                    color: brandColors.primary,
                    "&:hover": { color: brandColors.secondary },
                  }}
                >
                  Conseils Personnalisés
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm">
                  <p className="text-gray-600">
                    {results.ai_analysis.conseils || "Aucun conseil disponible"}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="routine">
                <AccordionTrigger
                  className="py-2 sm:py-3"
                  style={{
                    color: brandColors.primary,
                    "&:hover": { color: brandColors.secondary },
                  }}
                >
                  Routine Recommandée
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm">
                  <div className="space-y-3">
                    <div className="text-gray-600">
                      {results.ai_analysis.routine ||
                        "Aucune routine disponible"}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </Card>
    </section>
  );
}
