"use client";

import { useEffect, useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Sparkles, Check, Download, Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getBrandColors } from "@/lib/brandConfig";
import { Button } from "@/components/ui/button";
import { MainTitle, SubTitle } from "@/components/ui/titles";
import { firstModelColors, secondModelClassColors } from "@/lib/classColors";
import { SKIN_PROBLEMS_INFO } from "@/lib/skinConditionsData";
import { OptimizedImage } from "@/components/ui/skeleton-image";

// Fonction pour obtenir des conseils en fonction des détections
const getSkinAdvice = (detections, aiAnalysis) => {
  if (aiAnalysis) {
    return {
      interpretation:
        aiAnalysis.interpretation || "Aucune interprétation disponible",
      conseils: aiAnalysis.conseils || "Aucun conseil disponible",
      routine: aiAnalysis.routine || "Aucune routine disponible",
    };
  }

  const advice = {
    interpretation: "Aucune interprétation disponible",
    conseils: "Aucun conseil disponible",
    routine: "Aucune routine disponible",
  };

  return advice;
};

const filterAndValidateDetections = (detections) => {
  if (!detections) return [];

  // Separate cernes from other detections
  const cernesDetections = detections.filter(d => d.class_name === "Cernes");
  const otherDetections = detections.filter(d => d.class_name !== "Cernes");

  // First filter: Remove low confidence cernes (below 30%)
  let validCernes = cernesDetections.filter(d => d.confidence > 0.3);

  // If no valid cernes after confidence filtering, return other detections
  if (validCernes.length === 0) {
    return otherDetections;
  }

  // If only 1 or 2 valid cernes remain after confidence filtering
  if (validCernes.length <= 2) {
    return [...validCernes, ...otherDetections];
  }

  // Sort remaining cernes by confidence
  validCernes.sort((a, b) => b.confidence - a.confidence);

  // Function to check if two boxes are approximately aligned horizontally
  const areBoxesAlignedHorizontally = (box1, box2) => {
    const [, y1a] = box1;
    const [, y1b] = box2;
    // Allow for some horizontal variation (10% of image height)
    const yThreshold = 0.1;
    return Math.abs(y1a - y1b) < yThreshold;
  };

  // Group detections by horizontal alignment
  const groups = validCernes.reduce((acc, detection) => {
    // Try to find a group where this detection aligns horizontally with existing members
    const existingGroup = acc.find(group => 
      group.some(d => areBoxesAlignedHorizontally(d.bbox, detection.bbox))
    );

    if (existingGroup) {
      existingGroup.push(detection);
    } else {
      acc.push([detection]);
    }
    
    return acc;
  }, []);

  // Sort groups by size and then by max confidence
  const sortedGroups = groups.sort((a, b) => {
    if (b.length !== a.length) return b.length - a.length;
    const maxConfA = Math.max(...a.map(d => d.confidence));
    const maxConfB = Math.max(...b.map(d => d.confidence));
    return maxConfB - maxConfA;
  });

  // Take up to 2 highest confidence detections from the best aligned group
  const finalCernes = (sortedGroups[0] || [])
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 2);

  // Return filtered cernes combined with other detections
  return [...finalCernes, ...otherDetections];
};

const getColorForDetection = (className, modelVersion) => {
  return modelVersion === '2.0' ? 
    (secondModelClassColors[className] || "rgba(79, 70, 229, 0.7)") :
    (secondModelClassColors[className] || "rgba(79, 70, 229, 0.7)");
};

export default function ResultsSection({ results, imageUrl }) {
  const [showAllProbabilities, setShowAllProbabilities] = useState(false);
  const [annotatedImageUrl, setAnnotatedImageUrl] = useState(null);
  const imageCanvasRef = useRef(null);
  const brandColors = getBrandColors();
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  useEffect(() => {
    console.log("imageUrl in results-section:", imageUrl);
    console.log("Results in results-section:", results);
    if (results?.detections && imageUrl) {
      // Filter detections before creating annotated image
      const filteredDetections = filterAndValidateDetections(results.detections);
      results.detections = filteredDetections; // Update the results object
      createAnnotatedImage();
    }
  }, [results, imageUrl]);

  if (!results) return null;

  const createAnnotatedImage = () => {
    const image = new Image();
    image.crossOrigin = "Anonymous";
    image.src = imageUrl;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(image, 0, 0);

      results.detections.forEach((detection) => {
        const [x1, y1, x2, y2] = detection.bbox;
        const width = x2 - x1;
        const height = y2 - y1;
        const className = detection.class_name;
        const confidence = Math.round(detection.confidence * 100);

        const color = getColorForDetection(className, results.model_version);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, width, height);

        const text = `${className} ${confidence}%`;
        const textWidth = ctx.measureText(text).width;

        ctx.fillStyle = color;
        ctx.fillRect(x1, y1 - 20, textWidth + 10, 20);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "14px Arial";
        ctx.fillText(text, x1 + 5, y1 - 5);
      });

      const dataUrl = canvas.toDataURL("image/jpeg");
      setAnnotatedImageUrl(dataUrl);
    };
  };

  const downloadAnnotatedImage = () => {
    if (!annotatedImageUrl) return;

    const link = document.createElement("a");
    link.href = annotatedImageUrl;
    link.download = "analyse-cutanee.jpg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const prepareDetectionData = () => {
    if (!results.detections || results.detections.length === 0) {
      return {
        counts: {},
        topConditions: {},
      };
    }

    const counts = {};
    const totalDetections = results.detections.length;

    results.detections.forEach((detection) => {
      const className = detection.class_name;
      if (!counts[className]) {
        counts[className] = {
          count: 1,
          confidence: detection.confidence,
          percentage: 0,
        };
      } else {
        counts[className].count++;
        if (detection.confidence > counts[className].confidence) {
          counts[className].confidence = detection.confidence;
        }
      }
    });

    Object.keys(counts).forEach((key) => {
      counts[key].percentage = (counts[key].count / totalDetections) * 100;
    });

    const probabilities = Object.entries(counts).reduce((obj, [key, value]) => {
      obj[key] = value.percentage;
      return obj;
    }, {});

    const topConditions = Object.entries(probabilities)
      .sort(([, valueA], [, valueB]) => valueB - valueA)
      .slice(0, 3)
      .reduce((obj, [key, value]) => {
        obj[key] = value;
        return obj;
      }, {});

    return {
      counts,
      probabilities,
      topConditions,
    };
  };

  const detectionData = prepareDetectionData();
  const skinAdvice = getSkinAdvice(
    results.detections || [],
    results.ai_analysis
  );

  useEffect(() => {
    const resultsSectionEl = document.getElementById("results-section");
    if (resultsSectionEl) {
      resultsSectionEl.setAttribute(
        "data-conditions",
        JSON.stringify(detectionData.topConditions)
      );
    }
  }, [detectionData.topConditions]);

  const SKIN_TYPES_INFO = {
    dry: {
      description: "La peau sèche manque d'hydratation et de sébum. Elle peut être inconfortable, tiraillante et sujette aux squames.",
      image: "skin-types/dry.webp"
    },
    normal: {
      description: "La peau normale présente un bon équilibre entre hydratation et production de sébum. Elle est souple, douce et confortable.",
      image: "skin-types/normal.webp"
    },
    oily: {
      description: "La peau grasse produit un excès de sébum. Elle est brillante, particulièrement dans la zone T, et peut être sujette aux imperfections.",
      image: "skin-types/oily.webp"
    }
  };

  const renderSkinTypeSection = () => {
    if (!results.skin_type || !results.skin_type_probabilities) {
      return null;
    }

    const skinTypes = {
      dry: "Peau sèche",
      normal: "Peau normale",
      oily: "Peau grasse",
    };

    const skinTypeColor = (type) => {
      if (type === "dry") return "from-amber-300 to-amber-500";
      if (type === "normal") return "from-green-300 to-green-500";
      return "from-blue-300 to-blue-500";
    };

    const mainSkinType = Object.entries(results.skin_type_probabilities).sort(
      (a, b) => b[1] - a[1]
    )[0][0];

    // Update this section to display French translation
    return (
      <div className="space-y-3 sm:space-y-4 bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <SubTitle>Type de peau</SubTitle>
          <div className="flex items-center gap-2">
            <div
              className={`h-3 w-3 rounded-full bg-gradient-to-r ${skinTypeColor(
                mainSkinType
              )}`}
            ></div>
            <span
              className="font-bold text-base sm:text-lg"
              style={{ color: brandColors.primary }}
            >
              {skinTypes[mainSkinType] || mainSkinType}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {Object.entries(results.skin_type_probabilities).map(
            ([type, probability]) => (
              <div key={type} className="space-y-1.5">
                <div className="flex justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">
                      {skinTypes[type] || type}
                    </span>
                    <div 
                      className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs cursor-pointer hover:bg-gray-200 transition-colors"
                      onClick={() => {
                        setSelectedProblem({
                          name: skinTypes[type],
                          ...SKIN_TYPES_INFO[type]
                        });
                        setShowInfoModal(true);
                      }}
                    >
                      <Info size={12} className="text-gray-400" />
                    </div>
                  </div>
                  <span className="text-gray-500 font-semibold">
                    {probability.toFixed(2)}%
                  </span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${skinTypeColor(
                      type
                    )}`}
                    style={{ width: `${probability}%` }}
                  ></div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    );
  };

  const renderProbabilityBars = (probabilities) => {
    if (!probabilities || Object.keys(probabilities).length === 0) {
      return <p className="text-gray-500 italic">Aucune condition détectée</p>;
    }

    const { counts } = detectionData;

    const sortedProbabilities = Object.entries(probabilities).sort(
      (a, b) => b[1] - a[1]
    );

    const entriesToShow = showAllProbabilities
      ? sortedProbabilities
      : sortedProbabilities.slice(0, 8);

    const hasMoreEntries = sortedProbabilities.length > 8;

    return (
      <>
        <div className="space-y-4">
          {entriesToShow.map(([type, probability]) => {
            const color = getColorForDetection(type, results.model_version);
            const rgbColor = color.replace("rgba(", "").replace(")", "").split(",");
            const solidColor = `rgb(${rgbColor[0]}, ${rgbColor[1]}, ${rgbColor[2]})`;

            return (
              <div key={type} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: solidColor }}
                    ></div>
                    <span className="font-medium text-gray-700">{type}</span>
                    <div 
                      className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs cursor-pointer hover:bg-gray-200 transition-colors"
                      onClick={() => {
                        setSelectedProblem({
                          name: type,
                          ...SKIN_PROBLEMS_INFO[type]
                        });
                        setShowInfoModal(true);
                      }}
                    >
                      <span>{counts[type].count}</span>
                      <Info size={12} className="text-gray-400" />
                    </div>
                  </div>
                  <span className="text-gray-500 font-semibold">
                    {probability.toFixed(2)}%
                  </span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${probability}%`,
                      backgroundColor: solidColor,
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Modal */}
        <Dialog open={showInfoModal} onOpenChange={setShowInfoModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{selectedProblem?.name}</DialogTitle>
            </DialogHeader>
            {selectedProblem && (
              <div className="space-y-4">
                {selectedProblem.image && (
                  <div className="relative aspect-video">
                    <OptimizedImage
                      src={selectedProblem.image}
                      alt={selectedProblem.name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}
                <p className="text-sm text-gray-600 leading-relaxed">
                  {selectedProblem.description || "Aucune description disponible."}
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {hasMoreEntries && (
          <button
            onClick={() => setShowAllProbabilities(!showAllProbabilities)}
            className="mt-5 text-sm font-medium w-full py-2 px-4 rounded-lg transition-all hover:opacity-90 flex items-center justify-center gap-2"
            style={{
              background: `linear-gradient(135deg, ${brandColors.primary}80, ${brandColors.secondary}80)`,
              color: "#fff",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
            }}
          >
            {showAllProbabilities ? (
              <>
                Afficher moins <span className="text-xs">▲</span>
              </>
            ) : (
              <>
                Afficher plus de détails <span className="text-xs">▼</span>
              </>
            )}
          </button>
        )}
      </>
    );
  };

  const getMainCondition = () => {
    if (
      !detectionData.topConditions ||
      Object.keys(detectionData.topConditions).length === 0
    ) {
      return { name: "Aucune condition détectée", confidence: 0 };
    }
    const [mainType, confidence] = Object.entries(
      detectionData.topConditions
    )[0];
    return {
      name: mainType,
      confidence,
    };
  };

  const mainCondition = getMainCondition();

  return (
    <section id="results-section" className="mb-8 md:mb-10">
      <Card className="p-4 sm:p-6 bg-white shadow rounded-xl border border-gray-100">
        <div className="text-center mb-6 sm:mb-8">
          <MainTitle>
            Résultats de Votre Analyse Cutanée
          </MainTitle>
          <p className="text-sm text-gray-500">
            Analyse complétée avec précision
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-6 sm:mb-8">
          <div className="space-y-3 sm:space-y-4">
            {renderSkinTypeSection()}
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <SubTitle>Problèmes Détectés</SubTitle>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-yellow-500" />
                <span
                  className="font-bold text-base sm:text-lg"
                  style={{ color: brandColors.primary }}
                >
                  {mainCondition.name}
                </span>
              </div>
            </div>

            {renderProbabilityBars(detectionData.probabilities)}
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm">
              <SubTitle>Analyse Détaillée</SubTitle>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem
                value="interpretation"
                className="border-b border-gray-200"
              >
                <AccordionTrigger className="py-3 hover:no-underline group">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-full bg-gradient-to-r from-blue-100 to-blue-200 text-blue-600">
                      <Check size={14} />
                    </div>
                    <span
                      className="font-medium"
                      style={{ color: brandColors.blackText }}
                    >
                      Interprétation
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-sm py-4">
                  <div className="bg-white border border-gray-100 p-4 rounded-lg text-gray-700 leading-relaxed shadow-sm">
                    <p className="whitespace-pre-line tracking-wide">
                      {skinAdvice.interpretation}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="advice"
                className="border-b border-gray-200"
              >
                <AccordionTrigger className="py-3 hover:no-underline group">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-full bg-gradient-to-r from-green-100 to-green-200 text-green-600">
                      <Check size={14} />
                    </div>
                    <span
                      className="font-medium"
                      style={{ color: brandColors.blackText }}
                    >
                      Conseils Personnalisés
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-sm py-4">
                  <div className="bg-white border border-gray-100 p-4 rounded-lg text-gray-700 leading-relaxed shadow-sm">
                    <p className="whitespace-pre-line tracking-wide">
                      {skinAdvice.conseils}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="routine">
                <AccordionTrigger className="py-3 hover:no-underline group">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-full bg-gradient-to-r from-purple-100 to-purple-200 text-purple-600">
                      <Check size={14} />
                    </div>
                    <span
                      className="font-medium"
                      style={{ color: brandColors.blackText }}
                    >
                      Routine Recommandée
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-sm py-4">
                  <div className="bg-white border border-gray-100 p-4 rounded-lg text-gray-700 leading-relaxed shadow-sm">
                    <p className="whitespace-pre-line tracking-wide">
                      {skinAdvice.routine}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        {annotatedImageUrl && (
          <div className="mt-8 text-center">
            <div className="bg-gradient-to-r from-gray-100 to-gray-50 p-4 rounded-xl shadow-sm">
              <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-4 flex justify-center items-center gap-2">
                <SubTitle>Image Analysée</SubTitle>
                <span className="inline-block px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full text-xs">
                  {results.detections?.length || 0} détections
                </span>
              </h3>

              <div className="mb-5">
                <div className="relative max-w-md mx-auto rounded-xl overflow-hidden shadow-lg border-2 border-white">
                  <OptimizedImage
                    src={annotatedImageUrl}
                    alt="Image analysée avec détections"
                    className="w-full h-auto"
                  />
                  <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs py-1 px-2 rounded">
                    Analyse AI
                  </div>
                </div>
              </div>

              <Button
                onClick={downloadAnnotatedImage}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                style={{
                  backgroundImage: `linear-gradient(to right, ${brandColors.primary}, ${brandColors.secondary})`,
                  color: "#fff",
                }}
              >
                <Download size={18} />
                Télécharger l'image analysée
              </Button>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
