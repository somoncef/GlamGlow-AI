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

// Tableau de correspondance des noms de classes en français
const CLASS_NAMES_FR = {
  "acne": "Acné",
  "blackheads": "Points noirs",
  "darkcircle": "Cernes",
  "healthyskin": "Peau saine",
  "lipwrinkles": "Rides du contour des lèvres",
  "melasma": "Mélasma",
  "milia": "Milium",
  "papule": "Papule",
  "periorbitalwrinkles": "Rides périorbitaires",
  "pustule": "Pustule",
  "rosacea": "Rosacée",
  "seborrheicdermatitis": "Dermatite séborrhéique",
  "skinredness": "Rougeurs cutanées",
  "skintag": "Molluscum",
  "sunburn": "Coup de soleil",
  "tineacorporis": "Teigne",
  "vitiligo": "Vitiligo",
  "whiteheads": "Points blancs"
};

// Fonction pour obtenir des conseils en fonction des détections
const getSkinAdvice = (detections) => {
  // Grouper et compter les détections par type
  const conditionCounts = {};
  detections.forEach(detection => {
    const className = detection.class_name;
    if (!conditionCounts[className]) {
      conditionCounts[className] = {
        count: 1,
        confidence: detection.confidence
      };
    } else {
      conditionCounts[className].count++;
      if (detection.confidence > conditionCounts[className].confidence) {
        conditionCounts[className].confidence = detection.confidence;
      }
    }
  });

  // Trouver la condition principale (celle avec le plus haut niveau de confiance)
  let mainCondition = null;
  let highestConfidence = 0;
  
  Object.entries(conditionCounts).forEach(([className, data]) => {
    if (data.confidence > highestConfidence) {
      highestConfidence = data.confidence;
      mainCondition = className;
    }
  });

  // Générer des conseils en fonction de la condition principale
  const advice = {
    interpretation: "Aucune interprétation disponible",
    conseils: "Aucun conseil disponible",
    routine: "Aucune routine disponible"
  };

  if (mainCondition) {
    switch (mainCondition) {
      case "acne":
        advice.interpretation = "Vous présentez des signes d'acné, caractérisée par des inflammations et obstructions des pores.";
        advice.conseils = "Évitez de toucher votre visage, lavez-le deux fois par jour avec un nettoyant doux. Cherchez des produits contenant du peroxyde de benzoyle ou de l'acide salicylique.";
        advice.routine = "Matin : Nettoyant doux, traitement anti-acné, hydratant sans huile, SPF\nSoir : Nettoyant, traitement à l'acide salicylique, crème légère";
        break;
      case "blackheads":
        advice.interpretation = "Vous avez des points noirs, qui sont des pores obstrués dont la surface est oxydée.";
        advice.conseils = "Utilisez des produits contenant de l'acide salicylique pour déboucher les pores et exfoliez votre peau 1-2 fois par semaine.";
        advice.routine = "Matin : Nettoyant, tonique clarifiant, hydratant léger\nSoir : Nettoyant profond, exfoliant à l'acide salicylique, sérum hydratant";
        break;
      case "skinredness":
        advice.interpretation = "Votre peau présente des rougeurs qui peuvent être liées à une sensibilité ou une irritation.";
        advice.conseils = "Utilisez des produits apaisants comme ceux contenant de l'aloe vera, du panthénol ou de la niacinamide. Évitez les ingrédients irritants et l'eau très chaude.";
        advice.routine = "Matin : Nettoyant doux, sérum apaisant, crème hydratante pour peau sensible, SPF\nSoir : Nettoyant sans savon, crème réparatrice calmante";
        break;
      case "whiteheads":
        advice.interpretation = "Vous avez des points blancs, qui sont des pores obstrués par du sébum et des cellules mortes.";
        advice.conseils = "Utilisez un exfoliant chimique doux avec AHA/BHA, maintenez une routine de nettoyage régulière et évitez les produits comédogènes.";
        advice.routine = "Matin : Nettoyant doux, tonique aux acides de fruits, hydratant léger\nSoir : Double nettoyage, sérum exfoliant aux AHA/BHA (2-3 fois par semaine), hydratant non comédogène";
        break;
      default:
        if (mainCondition in CLASS_NAMES_FR) {
          advice.interpretation = `Vous présentez des signes de ${CLASS_NAMES_FR[mainCondition]}.`;
          advice.conseils = "Consultez un dermatologue pour un diagnostic précis et un traitement adapté à votre condition cutanée.";
          advice.routine = "Matin : Nettoyant doux, hydratant non comédogène, protection solaire\nSoir : Nettoyant doux, soin hydratant adapté à votre type de peau";
        }
    }
  } else if (detections.length === 0) {
    advice.interpretation = "Votre peau semble être en bon état général.";
    advice.conseils = "Continuez votre routine de soins actuelle et assurez-vous de toujours utiliser une protection solaire.";
    advice.routine = "Maintenez une routine simple : nettoyant, hydratant et SPF quotidien.";
  }

  return advice;
};

export default function ResultsSection({ results, imageUrl }) {
  const [showAllProbabilities, setShowAllProbabilities] = useState(false);
  const [annotatedImageUrl, setAnnotatedImageUrl] = useState(null);
  const imageCanvasRef = useRef(null);
  const brandColors = getBrandColors();

  useEffect(() => {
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
      results.detections.forEach(detection => {
        const [x1, y1, x2, y2] = detection.bbox;
        const width = x2 - x1;
        const height = y2 - y1;
        const className = CLASS_NAMES_FR[detection.class_name] || detection.class_name;
        const confidence = Math.round(detection.confidence * 100);
        
        // Choisir une couleur en fonction de la classe
        let color;
        switch (detection.class_name) {
          case "acne":
          case "papule":
          case "pustule":
            color = 'rgba(255, 0, 0, 0.7)'; // Rouge pour l'acné
            break;
          case "blackheads":
          case "whiteheads":
            color = 'rgba(0, 0, 255, 0.7)'; // Bleu pour les points noirs/blancs
            break;
          case "skinredness":
          case "rosacea":
            color = 'rgba(255, 150, 0, 0.7)'; // Orange pour les rougeurs
            break;
          default:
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
    results.detections.forEach(detection => {
      const className = detection.class_name;
      if (!counts[className]) {
        counts[className] = {
          count: 1,
          confidence: detection.confidence
        };
      } else {
        counts[className].count++;
        if (detection.confidence > counts[className].confidence) {
          counts[className].confidence = detection.confidence;
        }
      }
    });

    // Convertir en format pour l'affichage des probabilités
    const probabilities = Object.entries(counts).reduce((obj, [key, value]) => {
      obj[key] = value.confidence * 100; // Convertir en pourcentage
      return obj;
    }, {});

    // Extraire les 3 premières conditions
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
  const skinAdvice = getSkinAdvice(results.detections || []);

  // Transmettre les conditions cutanées détectées aux recommandations de produits
  useEffect(() => {
    const resultsSectionEl = document.getElementById('results-section');
    if (resultsSectionEl) {
      resultsSectionEl.setAttribute('data-conditions', JSON.stringify(detectionData.topConditions));
    }
  }, [detectionData.topConditions]);

  const getProgressColor = (probability) => {
    if (probability > 20) return "bg-red-400";
    if (probability > 10) return "bg-orange-400";
    if (probability > 5) return "bg-yellow-400";
    return "bg-green-400";
  };

  const renderProbabilityBars = (probabilities) => {
    if (!probabilities || Object.keys(probabilities).length === 0) {
      return <p className="text-gray-500 italic">Aucune condition détectée</p>;
    }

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
              <span className="font-medium text-gray-700">{CLASS_NAMES_FR[type] || type}</span>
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
            {showAllProbabilities
              ? "Afficher moins"
              : "Afficher plus de détails"}
          </button>
        )}
      </>
    );
  };

  // Obtenir la condition principale
  const getMainCondition = () => {
    if (!detectionData.topConditions || Object.keys(detectionData.topConditions).length === 0) {
      return { name: "Aucune condition détectée", confidence: 0 };
    }
    
    const [mainType, confidence] = Object.entries(detectionData.topConditions)[0];
    return { 
      name: CLASS_NAMES_FR[mainType] || mainType,
      confidence 
    };
  };

  const mainCondition = getMainCondition();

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
