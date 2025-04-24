"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Upload,
  Camera,
  RefreshCw,
  Info,
  X,
  ArrowLeft,
  ArrowRight,
  ScanFace,
} from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";
import TermsAndConditions from "@/components/terms-and-conditions";
import InstructionsModal from "@/components/instructions-modal";
import { MainTitle } from "@/components/ui/titles";

const API_URL =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://localhost:5000";

export default function UploadSection({ onAnalysisComplete }) {
  const [image, setImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAnalyzingV2, setIsAnalyzingV2] = useState(false);
  const [activeModel, setActiveModel] = useState("1.0");
  const [modelResults, setModelResults] = useState({
    "1.0": null,
    "2.0": null,
  });
  const [showCamera, setShowCamera] = useState(false);
  const [showCameraDropdown, setShowCameraDropdown] = useState(false);
  const [error, setError] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pendingUpload, setPendingUpload] = useState(null);
  const [loadingImages, setLoadingImages] = useState({ good: true, bad: true });
  const [isFaceScanning, setIsFaceScanning] = useState(false);
  const [isSmartScanActive, setIsSmartScanActive] = useState(false);
  const [faceScanStatus, setFaceScanStatus] = useState(null);
  const [scanSessionFolder, setScanSessionFolder] = useState(null);
  const [statusPollingInterval, setStatusPollingInterval] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const brandColors = getBrandColors();
  const [hasViewedInstructions, setHasViewedInstructions] = useState(false);

  // Check if terms were previously accepted
  useEffect(() => {
    const hasAcceptedTerms = localStorage.getItem("termsAccepted") === "true";
    setTermsAccepted(hasAcceptedTerms);
  }, []);

  // Check if instructions were previously viewed
  useEffect(() => {
    const hasViewed = localStorage.getItem("hasViewedInstructions") === "true";
    setHasViewedInstructions(hasViewed);
  }, []);

  // Modern image skeleton loader component
  const ImageSkeleton = ({ type }) => {
    const isGood = type === "good";
    const backgroundColor = isGood ? "bg-green-50" : "bg-red-50";
    const borderColor = isGood ? "border-green-200" : "border-red-200";
    const iconColor = isGood ? brandColors.primary : "#f56565";

    return (
      <div
        className={`absolute inset-0 ${backgroundColor} flex flex-col items-center justify-center`}
      >
        <div className="relative w-full h-full">
          {/* Shimmer effect overlay */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="shimmer-effect"></div>
          </div>

          {/* Content skeleton */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            <div
              className={`w-16 h-16 rounded-full ${borderColor} border-2 flex items-center justify-center mb-2`}
            >
              <Camera className="h-6 w-6" style={{ color: iconColor }} />
            </div>

            {/* Skeleton lines */}
            <div
              className={`w-3/4 h-2 ${borderColor} rounded-full mb-2 animate-pulse`}
            ></div>
            <div
              className={`w-1/2 h-2 ${borderColor} rounded-full animate-pulse`}
            ></div>
          </div>
        </div>
      </div>
    );
  };
  // Reset loading states when changing instruction
  useEffect(() => {
    if (showInstructions) {
      setLoadingImages({ good: true, bad: true });
    }
  }, [currentInstructionIndex, showInstructions]);

  const toggleInstructions = () => {
    setShowInstructions(!showInstructions);
    if (!showInstructions) {
      setCurrentInstructionIndex(0);
      setHasViewedInstructions(true);
      localStorage.setItem("hasViewedInstructions", "true");
    }
  };

  const goToNextInstruction = () => {
    setCurrentInstructionIndex((prev) =>
      Math.min(prev + 1, instructionsList.length - 1)
    );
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
      badAlt: "Mauvais exemple: visage décentré",
    },
    {
      id: 1,
      isPositive: true,
      text: "Bonne lumière naturelle",
      goodImg: "/examples/good-lighting.png",
      goodAlt: "Bon exemple: bonne lumière",
      badImg: "/examples/bad-lighting.png",
      badAlt: "Mauvais exemple: mauvaise lumière",
    },
    {
      id: 2,
      isPositive: true,
      text: "Peau propre sans maquillage",
      goodImg: "/examples/good-clean.png",
      goodAlt: "Bon exemple: peau propre",
      badImg: "/examples/bad-makeup.png",
      badAlt: "Mauvais exemple: avec maquillage",
    },
    {
      id: 3,
      isPositive: true,
      text: "Vue de face pour les meilleures analyses",
      goodImg: "/examples/good-angle.png",
      goodAlt: "Bon exemple: vue de face",
      badImg: "/examples/bad-angle.png",
      badAlt: "Mauvais exemple: angle inadéquat",
    },
    {
      id: 4,
      isPositive: true,
      text: "Pour les points noirs ou problèmes difficiles à voir : Préférez une photo rapprochée et nette de la zone concernée",
      goodImg: "/examples/good-closeup.png",
      goodAlt: "Bon exemple: gros plan net",
      badImg: "/examples/bad-blurry.png",
      badAlt: "Mauvais exemple: photo floue",
    },
    {
      id: 5,
      isPositive: false,
      text: "Évitez les filtres et les retouches photo",
      goodImg: "/examples/good-nofilter.png",
      goodAlt: "Bon exemple: sans filtre",
      badImg: "/examples/bad-filter.png",
      badAlt: "Mauvais exemple: avec filtre",
    },
  ];

  useEffect(() => {
    // Add paste event listener to allow pasting images
    const handlePaste = (e) => {
      if (image || showCamera) return; // Don't handle paste if image already exists or camera is open

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const file = items[i].getAsFile();
          processFile(file);
          break;
        }
      }
    };

    document.addEventListener("paste", handlePaste);

    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [image, showCamera]);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!image && !showCamera) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (image || showCamera) return; // Don't handle drop if image already exists or camera is open

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      setError("Veuillez déposer une image valide");
      return;
    }

    processFile(file);
  };
  const processFile = (file) => {
    if (!file) return;

    // If terms not accepted, show terms dialog and store file for later
    if (!termsAccepted) {
      setPendingUpload(file);
      setShowTerms(true);
      return;
    }

    setSelectedImage(file);
    const fileUrl = URL.createObjectURL(file);
    setPreviewUrl(fileUrl);
    setImage(fileUrl);
    setError(null);

    // Ensure all camera and scanning states are cleaned up
    if (showCamera || isFaceScanning || isSmartScanActive) {
      stopCamera();
    }
  };

  const acceptTerms = (e) => {
    // Prevent any default browser behavior
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    // First save the pending upload reference before state updates
    const fileToProcess = pendingUpload;

    // Update local storage first to ensure persistence
    localStorage.setItem("termsAccepted", "true");

    // Clear pending upload state
    setPendingUpload(null);

    // Close the modal
    setShowTerms(false);

    // Update acceptance state
    setTermsAccepted(true);

    // Process the file if there was a pending upload
    if (fileToProcess) {
      // Use a longer timeout to ensure the modal fully closes and state updates
      setTimeout(() => {
        // Create a fresh URL object for the file
        const fileUrl = URL.createObjectURL(fileToProcess);
        setPreviewUrl(fileUrl);
        setSelectedImage(fileToProcess);
        setImage(fileUrl);
        setError(null);
      }, 100);
    } else {
      // If no pending upload but user was trying to use camera, start the camera
      setTimeout(() => {
        startCamera();
      }, 100);
    }

    return false;
  };

  const rejectTerms = (e) => {
    // Prevent any default browser behavior
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    setShowTerms(false);
    setPendingUpload(null);
    setError(
      "Vous devez accepter les conditions d'utilisation pour utiliser cette fonctionnalité."
    );

    return false;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleOpenFileDialog = () => {
    fileInputRef.current?.click();
  };

  // Add status polling function
  const pollFaceScanStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/face_scan_status`);
      const data = await response.json();
      setFaceScanStatus(data);

      if (data.completed) {
        setScanSessionFolder(data.session_folder);
        clearInterval(statusPollingInterval);
        setStatusPollingInterval(null);

        // Handle the result once scan is complete
        if (data.session_folder) {
          setIsFaceScanning(false);
          stopCamera();

          const sessionFolderName = data.session_folder.split(/[\/\\]/).pop();
          const finalImageUrl = `${API_URL}/uploads/${sessionFolderName}/center.jpg`;
          setPreviewUrl(finalImageUrl);
          setImage(finalImageUrl);
        }
      }
    } catch (error) {
      console.error("Error polling face scan status:", error);
    }
  }; // Only poll when smart scan is actively running
  useEffect(() => {
    if (isSmartScanActive) {
      const intervalId = setInterval(pollFaceScanStatus, 2000);
      setStatusPollingInterval(intervalId);
      return () => {
        clearInterval(intervalId);
        setStatusPollingInterval(null);
      };
    }
    return () => {
      if (statusPollingInterval) {
        clearInterval(statusPollingInterval);
        setStatusPollingInterval(null);
      }
    };
  }, [isSmartScanActive]);

  const analyzeImage = async () => {
    if (!selectedImage) {
      setError("Veuillez sélectionner une image avant de lancer l'analyse.");
      return;
    }

    setIsAnalyzing(true);
    setIsAnalyzingV2(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);

      // Call both endpoints and handle their responses individually
      const responses = await Promise.allSettled([
        fetch(`${API_URL}/predict`, {
          method: "POST",
          body: formData,
        }),
        fetch(`${API_URL}/predict/2.0`, {
          method: "POST",
          body: formData,
        }),
      ]);

      const [responseV1, responseV2] = responses;
      let resultV1 = null;
      let resultV2 = null;

      // Process model 1.0 response
      if (responseV1.status === 'fulfilled' && responseV1.value.ok) {
        resultV1 = await responseV1.value.json();
      }

      // Process model 2.0 response
      if (responseV2.status === 'fulfilled' && responseV2.value.ok) {
        resultV2 = await responseV2.value.json();
      }

      // Store results
      setModelResults({
        "1.0": resultV1,
        "2.0": resultV2,
      });

      // If both models failed, show error
      if (!resultV1 && !resultV2) {
        throw new Error("Erreur lors de l'analyse de l'image.");
      }

      // Set active model to whichever one succeeded
      if (!resultV1 && resultV2) {
        setActiveModel("2.0");
        onAnalysisComplete(resultV2, previewUrl);
      } else {
        setActiveModel("1.0");
        onAnalysisComplete(resultV1, previewUrl);
      }
    } catch (err) {
      console.error("Error analyzing image:", err);
      setError(
        err.message || "Une erreur s'est produite lors de l'analyse de l'image."
      );
    } finally {
      setIsAnalyzing(false);
      setIsAnalyzingV2(false);
    }
  };

  // Add this new effect to handle model switching
  useEffect(() => {
    if (modelResults[activeModel]) {
      onAnalysisComplete(modelResults[activeModel], previewUrl);
    }
  }, [activeModel]);

  const startCamera = async (mode = "normal") => {
    try {
      // Check if terms are accepted before starting camera
      if (!termsAccepted) {
        setShowTerms(true);
        return;
      }

      // Always stop current mode first
      if (isFaceScanning || isSmartScanActive) {
        try {
          await fetch(`${API_URL}/stop_camera`, { method: "POST" });
        } catch (error) {
          console.error("Error stopping camera on server:", error);
        }
      }

      // Stop current camera stream if it exists
      if (streamRef.current) {
        const tracks = streamRef.current.getTracks();
        tracks.forEach((track) => track.stop());
        streamRef.current = null;
      }

      // Clear any existing intervals
      if (statusPollingInterval) {
        clearInterval(statusPollingInterval);
        setStatusPollingInterval(null);
      }

      // Reset states before starting new mode
      setIsFaceScanning(false);
      setIsSmartScanActive(false);
      setFaceScanStatus(null);
      setShowCamera(true);
      if (mode === "scan") {
        // First clean up any existing state
        setIsFaceScanning(true);
        setIsSmartScanActive(true);
        // Reset face scan status
        setFaceScanStatus({
          snapshots_taken: { center: false, right: false, left: false },
          current_angle: "center",
          completed: false,
        });

        // Clear video source before switching to face scan stream
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }

        // Initialize a new smart scan session
        try {
          const response = await fetch(`${API_URL}/face_scan`, {
            method: "GET",
          });
          if (!response.ok) {
            throw new Error("Failed to initialize face scan");
          }
        } catch (error) {
          console.error("Error initializing face scan:", error);
          setError("Erreur lors de l'initialisation du scan");
          setIsFaceScanning(false);
          setIsSmartScanActive(false);
          return;
        }
      } else {
        // First ensure face scanning is completely stopped
        if (isFaceScanning) {
          try {
            await fetch(`${API_URL}/stop_camera`, {
              method: "POST",
            });
          } catch (error) {
            console.error("Error stopping camera on server:", error);
          }
          // Clear the polling immediately when switching modes
          if (statusPollingInterval) {
            clearInterval(statusPollingInterval);
            setStatusPollingInterval(null);
          }
          setFaceScanStatus(null);
        }
        setIsFaceScanning(false);
        // Original camera behavior
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
        });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please check permissions.");
      setShowCamera(false);
      setIsFaceScanning(false);
    }
  };
  const stopCamera = async () => {
    if (statusPollingInterval) {
      clearInterval(statusPollingInterval);
      setStatusPollingInterval(null);
    }

    // If we're in face scanning mode, call the stop_camera endpoint
    if (isFaceScanning || isSmartScanActive) {
      try {
        await fetch(`${API_URL}/stop_camera`, {
          method: "POST",
        });
      } catch (error) {
        console.error("Error stopping camera on server:", error);
      }
    }

    // Stop local camera stream if it exists
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach((track) => track.stop());
      streamRef.current = null;
    }

    setShowCamera(false);
    setIsFaceScanning(false);
    setIsSmartScanActive(false);
    setFaceScanStatus(null);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0);

    canvas.toBlob(
      (blob) => {
        const file = new File([blob], "camera-capture.png", {
          type: "image/jpeg",
        });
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
    // Reset image states
    setImage(null);
    setPreviewUrl(null);
    setSelectedImage(null);
    setError(null);

    // Reset model states
    setModelResults({ "1.0": null, "2.0": null });
    setActiveModel("1.0");
    setIsAnalyzing(false);
    setIsAnalyzingV2(false);

    // Reset analysis results in parent component
    onAnalysisComplete(null, null);
  };

  const FaceGuide = () => (
    <svg
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 pointer-events-none"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse
        cx="50"
        cy="50"
        rx="35"
        ry="45"
        stroke={`${brandColors.primary}80`}
        strokeWidth="2"
        strokeDasharray="4 2"
      />
    </svg>
  );

  // Enhance the CameraView component to better handle face scanning
  const CameraView = () => {
    const getAngleInstructions = () => {
      if (!faceScanStatus?.current_angle) return "";

      switch (faceScanStatus.current_angle) {
        case "center":
          return "Regardez droit vers la caméra";
        case "left":
          return "Tournez légèrement votre tête vers la gauche";
        case "right":
          return "Tournez légèrement votre tête vers la droite";
        default:
          return "Suivez les instructions à l'écran";
      }
    };

    const getCompletedSnapshots = () => {
      if (!faceScanStatus?.snapshots_taken) return 0;
      return Object.values(faceScanStatus.snapshots_taken).filter(Boolean)
        .length;
    };

    return (
      <div className="relative w-full max-w-[250px] h-[250px] sm:w-64 sm:h-64 mb-6 rounded-lg overflow-hidden">
        {isFaceScanning ? (
          <>
            <img
              src={`${API_URL}/face_scan`}
              alt="Face Scan"
              className="w-full h-full object-cover"
            />
            {faceScanStatus && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 text-center">
                <p className="font-medium mb-1">{getAngleInstructions()}</p>
                <div className="flex justify-center items-center space-x-2">
                  <div className="flex space-x-1">
                    {["center", "right", "left"].map((angle) => (
                      <div
                        key={angle}
                        className={`w-3 h-3 rounded-full ${
                          faceScanStatus.snapshots_taken[angle]
                            ? "bg-green-400"
                            : faceScanStatus.current_angle === angle
                            ? "bg-yellow-400 animate-pulse"
                            : "bg-gray-400"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm">{getCompletedSnapshots()}/3 photos</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            <FaceGuide />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-4">
              <Button
                onClick={capturePhoto}
                className="rounded-full w-12 h-12 flex items-center justify-center"
                style={{ backgroundColor: brandColors.primary }}
              >
                <Camera className="h-6 w-6" />
              </Button>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <Card className="p-4 sm:p-6 mb-8 md:mb-10 bg-white shadow-sm rounded-xl">
      <div className="text-center mb-4 sm:mb-6 relative">
        <div className="flex items-center justify-center mb-5">
          <MainTitle>Téléchargez Votre Photo</MainTitle>
          <button
            onClick={toggleInstructions}
            className={`ml-2 p-2 rounded-full hover:bg-gray-100 transition-colors relative group`}
            aria-label="Voir les instructions"
            style={{
              backgroundColor: hasViewedInstructions
                ? "transparent"
                : `${brandColors.primary}15`,
              boxShadow: hasViewedInstructions
                ? "none"
                : `0 0 0 2px ${brandColors.primary}30`,
            }}
          >
            <Info
              size={22}
              style={{ color: brandColors.primary }}
              className="transform group-hover:scale-110 transition-transform"
            />
            {!hasViewedInstructions && (
              <span
                className="absolute -top-1 -right-1 w-3 h-3 bg-pink-500 rounded-full animate-fade-in-out"
                style={{
                  backgroundColor: brandColors.primary,
                  animation: "fadeInOut 2s ease-in-out infinite",
                }}
              ></span>
            )}
          </button>
        </div>
        <p className="text-gray-600 text-sm sm:text-base">
          Pour de meilleurs résultats, utilisez une photo de face bien éclairée,
          sans maquillage
        </p>
        <div
          className="mt-2 mb-4 px-3 py-2 border-l-4 italic text-center w-full text-gray-700 bg-gray-50 rounded-r-md text-xs sm:text-sm"
          style={{ borderLeftColor: brandColors.primary }}
        >
          <p>
            « La qualité de votre photo influence directement la précision de
            notre analyse. »
          </p>
        </div>
      </div>

      {showInstructions && (
        <InstructionsModal
          instructionsList={instructionsList}
          currentInstructionIndex={currentInstructionIndex}
          setCurrentInstructionIndex={setCurrentInstructionIndex}
          toggleInstructions={toggleInstructions}
          brandColors={brandColors}
        />
      )}

      {showTerms && (
        <TermsAndConditions
          acceptTerms={acceptTerms}
          rejectTerms={rejectTerms}
        />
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
          <CameraView />
        ) : (
          <div
            ref={dropZoneRef}
            className={`w-full max-w-[250px] h-[250px] sm:w-64 sm:h-64 mb-6 border-2 border-dashed rounded-lg flex items-center justify-center transition-colors duration-200 ${
              isDragging ? "border-pink-400 bg-pink-50" : "border-pink-200"
            }`}
            style={{
              backgroundColor: isDragging
                ? `${brandColors.primary}20`
                : `${brandColors.secondary}20`,
              borderColor: isDragging
                ? brandColors.primary
                : brandColors.primary,
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="text-center p-4">
              <Camera
                className="mx-auto h-10 w-10 sm:h-12 sm:w-12"
                style={{ color: `${brandColors.primary}` }}
              />
              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                {isDragging ? (
                  <span className="font-medium">Déposez votre image ici</span>
                ) : (
                  <>
                    Téléchargez une photo claire de votre visage
                    <br />
                    <span className="text-xs opacity-80 mt-1 inline-block">
                      ou faites glisser une image ici, ou collez-la (Ctrl+V)
                    </span>
                  </>
                )}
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
              </Button>              {modelResults["1.0"] && modelResults["2.0"] ? (
                <div className="flex gap-2">
                  <Button
                    onClick={() => setActiveModel("1.0")}
                    className={`flex-1 ${
                      activeModel === "1.0" ? "ring-2" : ""
                    }`}
                    style={{
                      backgroundColor:
                        activeModel === "1.0" ? brandColors.primary : "white",
                      color:
                        activeModel === "1.0" ? "white" : brandColors.primary,
                      border: `1px solid ${brandColors.primary}`,
                    }}
                  >
                    <ArrowLeft
                      className={`h-4 w-4 ${
                        activeModel === "1.0" ? "animate-pulse" : ""
                      }`}
                    />
                    V1
                  </Button>
                  <Button
                    onClick={() => setActiveModel("2.0")}
                    className={`flex-1 ${
                      activeModel === "2.0" ? "ring-2" : ""
                    }`}
                    style={{
                      backgroundColor:
                        activeModel === "2.0" ? brandColors.primary : "white",
                      color:
                        activeModel === "2.0" ? "white" : brandColors.primary,
                      border: `1px solid ${brandColors.primary}`,
                    }}
                  >
                    V2
                    <ArrowRight
                      className={`h-4 w-4 ${
                        activeModel === "2.0" ? "animate-pulse" : ""
                      }`}
                    />
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={analyzeImage}
                  disabled={isAnalyzing || isAnalyzingV2}
                  className="flex-1 text-gray-800 hover:text-gray-500"
                  style={{
                    backgroundColor: brandColors.primary,
                  }}
                >
                  {isAnalyzing || isAnalyzingV2 ? (
                    <>
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Analyse en cours...
                    </>
                  ) : (
                    <>
                      <ScanFace className="mr-2 h-4 w-4" />
                      <span>Analyser ma peau</span>
                    </>
                  )}
                </Button>
              )}
            </>
          ) : (
            <>
              {" "}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-md">
                <div className="camera-dropdown relative flex-1">
                  <Button
                    onClick={() => setShowCameraDropdown(!showCameraDropdown)}
                    className="flex-1 w-full"
                    variant="outline"
                    style={{
                      borderColor: brandColors.secondary,
                      color: brandColors.secondary,
                    }}
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Prendre une photo
                  </Button>
                  {showCameraDropdown && (
                    <div
                      className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg overflow-hidden"
                      style={{ borderColor: brandColors.secondary }}
                    >
                      <div
                        className={`p-3 ${
                          showCamera && !isFaceScanning
                            ? "bg-gray-50 opacity-50 cursor-not-allowed"
                            : "hover:bg-gray-50 cursor-pointer"
                        } flex flex-col`}
                        onClick={() => {
                          if (!showCamera || isFaceScanning) {
                            startCamera("normal");
                            setShowCameraDropdown(false);
                          }
                        }}
                      >
                        <span className="font-medium">Photo simple</span>
                        <span className="text-xs text-gray-500 mt-0.5">
                          Une seule photo de face
                        </span>
                        {showCamera && !isFaceScanning && (
                          <span className="text-xs text-blue-600 mt-1">
                            Mode actuel
                          </span>
                        )}
                      </div>
                      <div className="p-3 bg-gray-50 opacity-70 cursor-not-allowed flex items-center justify-between border-b">
                        <div className="flex flex-col">
                          <span className="font-medium">Smart Scan</span>
                          <span className="text-xs text-gray-500 mt-0.5">
                            Analyse complète en 3 angles
                          </span>
                        </div>
                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full whitespace-nowrap ml-2">
                          Bientôt disponible
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleOpenFileDialog}
                  className="flex-1 text-gray-800 hover:text-gray-500"
                  style={{
                    backgroundColor: brandColors.primary,
                  }}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Importer
                </Button>
                <input
                  ref={fileInputRef}
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
