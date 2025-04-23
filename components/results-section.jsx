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
import { AlertCircle, Sparkles, Check, Download } from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";
import { Button } from "@/components/ui/button";

// // Translation map for skin conditions
// const classTranslations = {
//   'acne': 'Acné',
//   'blackheads': 'Points noirs',
//   'dark circles': 'Cernes',
//   'dark spot': 'Tache brune',
//   'eyebags': 'Poches sous les yeux',
//   'redness': 'Rougeurs',
//   'whiteheads': 'Points blancs',
//   'wrinkles': 'Rides',
// };

const class_colors = {
    'Acné': 'rgba(70, 130, 180, 0.7)',         // Steel Blue
    'Points noirs': 'rgba(0, 0, 0, 0.7)',       // Black
    'Cernes': 'rgba(75, 0, 130, 0.7)', // Indigo
    'Tache brune': 'rgba(139, 69, 19, 0.7)',  // Brown
    'Poches sous les yeux': 'rgba(128, 0, 128, 0.7)',     // Purple
    'Rougeurs': 'rgba(255, 192, 203, 0.7)', // Pink
    'Points blancs': 'rgba(245, 245, 245, 0.7)', // White Smoke
    'Rides': 'rgba(255, 0, 0, 0.7)',    // Red
}

// Fonction pour obtenir des conseils en fonction des détections
const getSkinAdvice = (detections, aiAnalysis) => {
  // Si nous avons l'analyse AI directement de la réponse, l'utiliser
  if (aiAnalysis) {
    return {
      interpretation: aiAnalysis.interpretation || "Aucune interprétation disponible",
      conseils: aiAnalysis.conseils || "Aucun conseil disponible",
      routine: aiAnalysis.routine || "Aucune routine disponible"
    };
  }
  // Générer des conseils en fonction de la condition principale
  const advice = {
    interpretation: "Aucune interprétation disponible",
    conseils: "Aucun conseil disponible",
    routine: "Aucune routine disponible"
  };

  return advice;
};

export default function ResultsSection({ results, imageUrl }) {
  const [showAllProbabilities, setShowAllProbabilities] = useState(false);
  const [annotatedImageUrl, setAnnotatedImageUrl] = useState(null);
  const imageCanvasRef = useRef(null);
  const brandColors = getBrandColors();

  useEffect(() => {
    console.log("imageUrl in results-section:", imageUrl);
    console.log("Results in results-section:", results);
    if (results?.detections && imageUrl) {
      // Créer l'image annotée lorsque les détections et l'URL de l'image sont disponibles
      createAnnotatedImage();
    }
  }, [results, imageUrl]);

  if (!results) return null;

  // Créer une image avec les boîtes englobantes
  const createAnnotatedImage = () => {
    const image = new Image();
    image.crossOrigin = "Anonymous";
    image.src = imageUrl;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      
      // Dessiner l'image d'origine
      ctx.drawImage(image, 0, 0);
        // Dessiner les boîtes englobantes
      results.detections.forEach(detection => {        const [x1, y1, x2, y2] = detection.bbox;
        const width = x2 - x1;
        const height = y2 - y1;
        const className = detection.class_name;
        const confidence = Math.round(detection.confidence * 100);
          // Choisir une couleur en fonction de la classe
        let color;
        if (class_colors[detection.class_name]) {
          // Utiliser la couleur définie dans class_colors
          color = class_colors[detection.class_name];
        } else {
          // Couleur par défaut si aucune couleur n'est définie
          color = 'rgba(255, 255, 0, 0.7)'; // Jaune par défaut
        }
        
        // Dessiner le rectangle
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, width, height);
          // Ajouter le texte avec fond
        const text = `${className} ${confidence}%`;
        const textWidth = ctx.measureText(text).width;
        
        // Fond du texte
        ctx.fillStyle = color;
        ctx.fillRect(x1, y1 - 20, textWidth + 10, 20);
        
        // Texte
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '14px Arial';
        ctx.fillText(text, x1 + 5, y1 - 5);
      });
      
      // Convertir le canvas en URL de données
      const dataUrl = canvas.toDataURL('image/jpeg');
      setAnnotatedImageUrl(dataUrl);
    };
  };

  // Télécharger l'image annotée
  const downloadAnnotatedImage = () => {
    if (!annotatedImageUrl) return;
    
    const link = document.createElement('a');
    link.href = annotatedImageUrl;
    link.download = 'analyse-cutanee.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Préparer les données pour l'affichage
  const prepareDetectionData = () => {
    if (!results.detections || results.detections.length === 0) {
      return {
        counts: {},
        topConditions: {}
      };
    }

    // Compter les occurrences de chaque condition
    const counts = {};
    const totalDetections = results.detections.length;

    // Count occurrences and store highest confidence for reference
    results.detections.forEach(detection => {
      const className = detection.class_name;
      if (!counts[className]) {
        counts[className] = {
          count: 1,
          confidence: detection.confidence,
          percentage: 0 // Will be calculated after counting
        };
      } else {
        counts[className].count++;
        if (detection.confidence > counts[className].confidence) {
          counts[className].confidence = detection.confidence;
        }
      }
    });

    // Calculate percentages based on occurrence frequency
    Object.keys(counts).forEach(key => {
      counts[key].percentage = (counts[key].count / totalDetections) * 100;
    });

    // Convert to format for display
    const probabilities = Object.entries(counts).reduce((obj, [key, value]) => {
      obj[key] = value.percentage;
      return obj;
    }, {});

    // Extract top conditions by percentage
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
      topConditions
    };
  };
    const detectionData = prepareDetectionData();
  const skinAdvice = getSkinAdvice(results.detections || [], results.ai_analysis);

  // Transmettre les conditions cutanées détectées aux recommandations de produits
  useEffect(() => {
    const resultsSectionEl = document.getElementById('results-section');
    if (resultsSectionEl) {
      resultsSectionEl.setAttribute('data-conditions', JSON.stringify(detectionData.topConditions));
    }
  }, [detectionData.topConditions]);
  const getProgressColor = (probability) => {
    if (probability > 40) return "bg-red-500";
    if (probability > 30) return "bg-orange-500";
    if (probability > 15) return "bg-yellow-500";
    return "bg-blue-400";
  };

  const renderProbabilityBars = (probabilities) => {
    if (!probabilities || Object.keys(probabilities).length === 0) {
      return <p className="text-gray-500 italic">Aucune condition détectée</p>;
    }

    // Get counts from detectionData for displaying occurrence numbers
    const { counts } = detectionData;
    
    // Trier les probabilités par valeur (plus élevée en premier)
    const sortedProbabilities = Object.entries(probabilities).sort(
      (a, b) => b[1] - a[1]
    );
    
    // Déterminer quelles entrées afficher
    const entriesToShow = showAllProbabilities
      ? sortedProbabilities
      : sortedProbabilities.slice(0, 8);

    // Vérifier s'il y a plus d'entrées à afficher
    const hasMoreEntries = sortedProbabilities.length > 8;

    return (
      <>
        {entriesToShow.map(([type, probability]) => (
          <div key={type} className="space-y-1">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-gray-700">
                {type} ({counts[type].count})
              </span>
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
            className="mt-4 text-sm font-medium text-center w-full py-2 px-4 shadow border-2 rounded-lg transition-all text-gray-800 hover:text-gray-600"
            style={{
              backgroundColor: `${brandColors.primary}80`,
              borderColor: `${brandColors.secondary}80`,
            }}
          >
            {showAllProbabilities ? "Afficher moins" : "Afficher plus de détails"}
          </button>
        )}
      </>
    );
  };

  // Obtenir la condition principale
  const getMainCondition = () => {
    if (!detectionData.topConditions || Object.keys(detectionData.topConditions).length === 0) {
      return { name: "Aucune condition détectée", confidence: 0 };
    }      const [mainType, confidence] = Object.entries(detectionData.topConditions)[0];
    return { 
      name: mainType,
      confidence 
    };
  };

  const mainCondition = getMainCondition();

  const renderSkinTypeSection = () => {
    if (!results.skin_type || !results.skin_type_probabilities) {
      return null;
    }

    const skinTypes = {
      'dry': 'Peau sèche',
      'normal': 'Peau normale',
      'oily': 'Peau grasse'
    };

    const skinTypeColor = (percentage) => {
      if (percentage > 40) return "bg-blue-500";
      if (percentage > 30) return "bg-teal-500";
      return "bg-green-500";
    };

    return (
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">
          Type de Peau
          <span className="block text-sm font-normal mt-1">
            Type principal:{" "}
            <span
              style={{ color: brandColors.primary }}
              className="font-bold text-xl"
            >
              {results.skin_type}
            </span>
          </span>
        </h3>

        <div className="space-y-3">
          {Object.entries(results.skin_type_probabilities).map(([type, probability]) => (
            <div key={type} className="space-y-1">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium text-gray-700">
                  {skinTypes[type] || type}
                </span>
                <span className="text-gray-500">{probability.toFixed(2)}%</span>
              </div>
              <Progress
                value={probability}
                max={100}
                className="h-2 bg-gray-100"
                indicatorClassName={skinTypeColor(probability)}
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section id="results-section" className="mb-8 md:mb-10">
      <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
        <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-center">
          Résultats de Votre Analyse Cutanée
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 sm:mb-8">
          {renderSkinTypeSection()}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">
              Problèmes de Peau Détectés
              <span className="block text-sm font-normal mt-1">
                Condition principale:{" "}
                <span
                  style={{ color: brandColors.primary }}
                  className="font-bold text-xl"
                >
                  {mainCondition.name} 
                </span>{" "}
                ({mainCondition.confidence.toFixed(2)}%)
              </span>
            </h3>

            {renderProbabilityBars(detectionData.probabilities)}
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
                    {skinAdvice.interpretation}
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
                    {skinAdvice.conseils}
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
                    <div className="text-gray-600 whitespace-pre-line">
                      {skinAdvice.routine}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        {annotatedImageUrl && (
          <div className="mt-6 text-center">
            <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-4">
              Image Analysée
            </h3>
            <div className="mb-4">
              <div className="relative max-w-md mx-auto rounded-lg overflow-hidden shadow-md">
                <img 
                  src={annotatedImageUrl} 
                  alt="Image analysée avec détections" 
                  className="w-full h-auto"
                />
              </div>
            </div>
            <Button
              onClick={downloadAnnotatedImage}
              className="inline-flex items-center gap-2"
              style={{
                backgroundColor: brandColors.primary,
              }}
            >
              <Download size={18} />
              Télécharger l'image analysée
            </Button>
          </div>
        )}
      </Card>
    </section>
  );
}
