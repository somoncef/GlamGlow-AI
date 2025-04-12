"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, Camera, RefreshCw, Info, X, ArrowLeft, ArrowRight } from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";

const API_URL = process.env.NODE_ENV === "production" 
  ? process.env.NEXT_PUBLIC_API_URL 
  : "http://localhost:5000";

export default function UploadSection({ onAnalysisComplete }) {
  const [image, setImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const brandColors = getBrandColors();

  const toggleInstructions = () => {
    setShowInstructions(!showInstructions);
    // Reset to first instruction when opening
    if (!showInstructions) setCurrentInstructionIndex(0);
  };

  const goToNextInstruction = () => {
    setCurrentInstructionIndex((prev) => Math.min(prev + 1, instructionsList.length - 1));
  };

  const goToPreviousInstruction = () => {
    setCurrentInstructionIndex((prev) => Math.max(prev - 1, 0));
  };

  const instructionsList = [
    {
      id: 0,
      isPositive: true,
      text: "Visage centré et entièrement visible",
      goodImg: "/examples/good-centered.png",
      goodAlt: "Bon exemple: visage centré",
      badImg: "/examples/bad-centered.png",
      badAlt: "Mauvais exemple: visage décentré"
    },
    {
      id: 1,
      isPositive: true,
      text: "Bonne lumière naturelle",
      goodImg: "/examples/good-lighting.png",
      goodAlt: "Bon exemple: bonne lumière",
      badImg: "/examples/bad-lighting.png",
      badAlt: "Mauvais exemple: mauvaise lumière"
    },
    {
      id: 2,
      isPositive: true,
      text: "Peau propre sans maquillage",
      goodImg: "/examples/good-clean.png",
      goodAlt: "Bon exemple: peau propre",
      badImg: "/examples/bad-makeup.png",
      badAlt: "Mauvais exemple: avec maquillage"
    },
    {
      id: 3,
      isPositive: true,
      text: "Vue de face pour les meilleures analyses",
      goodImg: "/examples/good-angle.png",
      goodAlt: "Bon exemple: vue de face",
      badImg: "/examples/bad-angle.png",
      badAlt: "Mauvais exemple: angle inadéquat"
    },
    {
      id: 4,
      isPositive: true,
      text: "Pour les points noirs ou problèmes difficiles à voir : Préférez une photo rapprochée et nette de la zone concernée",
      goodImg: "/examples/good-closeup.png",
      goodAlt: "Bon exemple: gros plan net",
      badImg: "/examples/bad-blurry.png",
      badAlt: "Mauvais exemple: photo floue"
    },
    {
      id: 5,
      isPositive: false,
      text: "Évitez les filtres et les retouches photo",
      goodImg: "/examples/good-nofilter.png",
      goodAlt: "Bon exemple: sans filtre",
      badImg: "/examples/bad-filter.png",
      badAlt: "Mauvais exemple: avec filtre"
    },
    {
      id: 6,
      isPositive: false,
      text: "Évitez les angles extrêmes ou vues partielles",
      goodImg: "/examples/good-full.png",
      goodAlt: "Bon exemple: vue complète",
      badImg: "/examples/bad-partial.png",
      badAlt: "Mauvais exemple: vue partielle"
    }
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const fileUrl = URL.createObjectURL(file);
      setPreviewUrl(fileUrl);
      setImage(fileUrl);
      setError(null);

      if (showCamera) {
        stopCamera();
      }
    }
  };

  const handleOpenFileDialog = () => {
    fileInputRef.current?.click();
  };

  const startCamera = async () => {
    try {
      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please check permissions.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob(
      (blob) => {
        const file = new File([blob], "camera-capture.png", { type: "image/jpeg" });
        setSelectedImage(file);
        const imageDataUrl = URL.createObjectURL(blob);
        setPreviewUrl(imageDataUrl);
        setImage(imageDataUrl);
        setError(null);
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const handleChangeImage = () => {
    setImage(null);
    setPreviewUrl(null);
    setSelectedImage(null);
    setError(null);
  };

  const analyzeImage = async () => {
    if (!selectedImage && !previewUrl) {
      setError("Veuillez d'abord sélectionner une image");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.error) {
          throw new Error(data.error);
        }
        throw new Error("Server responded with an error");
      }

      // Transform the API response format to match the component's expected structure
      const transformedData = {
        skin_disease: {
          prediction: data.prediction.label,
          confidence: data.prediction.confidence,
          probabilities: data.prediction.all_probabilities,
        },
        skin_type: {
          prediction: "Non détecté", // The API doesn't provide skin type
          confidence: 0,
          probabilities: {},
        },
        ai_analysis: data.ai_analysis,
        recommendations: {
          skin_disease: "Voir les conseils personnalisés ci-dessous",
          skin_type: "Voir les conseils personnalisés ci-dessous",
        },
      };

      // Pass the results to the parent component
      onAnalysisComplete(transformedData);

      // Scroll to results
      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      console.error("Error analyzing image:", err);
      setError(err.message || "Erreur lors de l'analyse de l'image. Veuillez réessayer.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6 mb-8 md:mb-10 bg-white shadow-sm rounded-xl">
      <div className="text-center mb-4 sm:mb-6 relative">
        <div className="flex items-center justify-center">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">
            Téléchargez Votre Photo
          </h2>
          <button 
            onClick={toggleInstructions} 
            className="ml-2 p-1 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Voir les instructions"
          >
            <Info size={18} style={{ color: brandColors.primary }} />
          </button>
        </div>
        <p className="text-gray-600 text-sm sm:text-base">
          Pour de meilleurs résultats, utilisez une photo de face bien éclairée,
          sans maquillage
        </p>
      </div>

      {showInstructions && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg relative">
            <button 
              onClick={toggleInstructions}
              className="absolute right-4 top-4 text-gray-500 hover:text-gray-800"
              aria-label="Fermer"
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-semibold mb-4" style={{ color: brandColors.primary }}>
              Instructions pour la photo ({currentInstructionIndex + 1}/{instructionsList.length})
            </h3>
            
            <div className="h-full mb-6">
              {/* Display current instruction */}
              <div className="mb-6">
                <div className="flex items-start mb-3">
                  <span className="text-lg font-medium">
                    {instructionsList[currentInstructionIndex].text}
                  </span>
                </div>
                
                <div className="flex gap-4 mt-4">
                  <div className="flex-1">
                    <div className="relative h-36 w-full border border-green-100 rounded-md overflow-hidden">
                      <div className="absolute top-2 right-2 z-10 bg-green-400 rounded-full w-6 h-6 flex items-center justify-center">
                        <span className="text-white font-bold">✓</span>
                      </div>
                      <Image 
                        src={instructionsList[currentInstructionIndex].goodImg} 
                        alt={instructionsList[currentInstructionIndex].goodAlt} 
                        fill 
                        className="object-cover" 
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-green-400 text-white text-xs px-2 py-0.5 text-center">
                        À faire
                      </div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="relative h-36 w-full border border-red-100 rounded-md overflow-hidden">
                      <div className="absolute top-2 right-2 z-10 bg-red-400 rounded-full w-6 h-6 flex items-center justify-center">
                        <span className="text-white font-bold">✗</span>
                      </div>
                      <Image 
                        src={instructionsList[currentInstructionIndex].badImg} 
                        alt={instructionsList[currentInstructionIndex].badAlt} 
                        fill
                        className="object-cover" 
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-red-400 text-white text-xs px-2 py-0.5 text-center">
                        À éviter
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Progress indicators */}
            <div className="flex justify-center space-x-1 mb-6">
              {instructionsList.map((_, index) => (
                <div 
                  key={index} 
                  className={`h-2 rounded-full transition-all ${
                    index === currentInstructionIndex 
                      ? 'w-6 bg-blue-500' 
                      : 'w-2 bg-gray-300'
                  }`}
                  style={{ 
                    backgroundColor: index === currentInstructionIndex 
                      ? brandColors.primary 
                      : '#e5e7eb' 
                  }}
                />
              ))}
            </div>
            
            {/* Navigation buttons */}
            <div className="flex gap-4">
              <Button 
                onClick={goToPreviousInstruction} 
                className="flex-1"
                variant="outline"
                disabled={currentInstructionIndex === 0}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Précédent
              </Button>
              
              {currentInstructionIndex < instructionsList.length - 1 ? (
                <Button 
                  onClick={goToNextInstruction} 
                  className="flex-1"
                  style={{ backgroundColor: brandColors.primary }}
                >
                  Suivant
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={toggleInstructions} 
                  className="flex-1"
                  style={{ backgroundColor: brandColors.primary }}
                >
                  Compris !
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col items-center">
        {image ? (
          <div className="relative w-full max-w-[250px] h-[250px] sm:w-64 sm:h-64 mb-6 rounded-lg overflow-hidden">
            <Image
              src={image}
              alt="Visage téléchargé"
              fill
              className="object-cover"
            />
          </div>
        ) : showCamera ? (
          <div className="relative w-full max-w-[250px] h-[250px] sm:w-64 sm:h-64 mb-6 rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute bottom-3 left-0 right-0 flex justify-center">
              <Button 
                onClick={capturePhoto} 
                className="rounded-full w-12 h-12 flex items-center justify-center"
                style={{
                  backgroundColor: brandColors.primary,
                }}
              >
                <Camera className="h-6 w-6" />
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="w-full max-w-[250px] h-[250px] sm:w-64 sm:h-64 mb-6 border-2 border-dashed border-pink-200 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: `${brandColors.secondary}20`,
              borderColor: brandColors.primary,
            }}
          >
            <div className="text-center p-4">
              <Camera
                className="mx-auto h-10 w-10 sm:h-12 sm:w-12"
                style={{ color: `${brandColors.primary}` }}
              />
              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                Téléchargez une photo claire de votre visage
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 mb-4 bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100 w-full max-w-md">
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-md">
          {image ? (
            <>
              <Button
                onClick={handleChangeImage}
                className="flex-1 text-gray-800"
                variant="outline"
                style={{
                  borderColor: brandColors.secondary,
                  color: brandColors.secondary,
                }}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Changer d'image
              </Button>
              <Button
                onClick={analyzeImage}
                disabled={isAnalyzing}
                className="flex-1 text-gray-800 hover:text-gray-500"
                style={{
                  backgroundColor: brandColors.primary,
                }}
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Analyse en cours...
                  </>
                ) : (
                  <>Analyser ma peau</>
                )}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={startCamera}
                className="flex-1"
                variant="outline"
                style={{
                  borderColor: brandColors.secondary,
                  color: brandColors.secondary,
                }}
              >
                <Camera className="mr-2 h-4 w-4" />
                Prendre une photo
              </Button>
              <Button
                onClick={handleOpenFileDialog}
                className="flex-1 text-gray-800 hover:text-gray-500"
                style={{
                  backgroundColor: brandColors.primary,
                }}
              >
                <Upload className="mr-2 h-4 w-4" />
                Importer une photo
              </Button>
              <input
                ref={fileInputRef}
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
