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
} from "lucide-react";
import { getBrandColors } from "@/lib/brandConfig";

const API_URL =
  process.env.NODE_ENV === "production"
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
  const [isDragging, setIsDragging] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pendingUpload, setPendingUpload] = useState(null);
  const [loadingImages, setLoadingImages] = useState({ good: true, bad: true });
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const brandColors = getBrandColors();

  // Check if terms were previously accepted
  useEffect(() => {
    const hasAcceptedTerms = localStorage.getItem("termsAccepted") === "true";
    setTermsAccepted(hasAcceptedTerms);
  }, []);

  // Modern image skeleton loader component
  const ImageSkeleton = ({ type }) => {
    const isGood = type === 'good';
    const backgroundColor = isGood ? 'bg-green-50' : 'bg-red-50';
    const borderColor = isGood ? 'border-green-200' : 'border-red-200';
    const iconColor = isGood ? brandColors.primary : '#f56565';
    
    return (
      <div className={`absolute inset-0 ${backgroundColor} flex flex-col items-center justify-center`}>
        <div className="relative w-full h-full">
          {/* Shimmer effect overlay */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="shimmer-effect"></div>
          </div>
          
          {/* Content skeleton */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            <div className={`w-16 h-16 rounded-full ${borderColor} border-2 flex items-center justify-center mb-2`}>
              <Camera className="h-6 w-6" style={{ color: iconColor }} />
            </div>
            
            {/* Skeleton lines */}
            <div className={`w-3/4 h-2 ${borderColor} rounded-full mb-2 animate-pulse`}></div>
            <div className={`w-1/2 h-2 ${borderColor} rounded-full animate-pulse`}></div>
          </div>
        </div>
      </div>
    );
  };

  // Add shimmer effect CSS
  useEffect(() => {
    // Add the shimmer effect styles if they don't already exist
    if (!document.getElementById('shimmer-style')) {
      const style = document.createElement('style');
      style.id = 'shimmer-style';
      style.innerHTML = `
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .shimmer-effect {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.5) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: shimmer 1.5s infinite;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Reset loading states when changing instruction
  useEffect(() => {
    if (showInstructions) {
      setLoadingImages({ good: true, bad: true });
    }
  }, [currentInstructionIndex, showInstructions]);

  const toggleInstructions = () => {
    setShowInstructions(!showInstructions);
    if (!showInstructions) setCurrentInstructionIndex(0);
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

    if (showCamera) {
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

  const startCamera = async () => {
    try {
      // Check if terms are accepted before starting camera
      if (!termsAccepted) {
        setShowTerms(true);
        return;
      }

      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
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
      tracks.forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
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
    setImage(null);
    setPreviewUrl(null);
    setSelectedImage(null);
    setError(null);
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

  const TermsAndConditions = () => (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl p-6 max-w-3xl w-full shadow-lg relative max-h-[80vh] overflow-y-auto">
        <button
          onClick={rejectTerms}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
        <h3
          className="text-2xl font-bold mb-6 text-center"
          style={{ color: brandColors.primary }}
        >
          Conditions d'Utilisation et Politique de Confidentialité
        </h3>

        <div className="prose prose-sm max-w-none mb-8 text-gray-700 px-2">
          <p className="font-medium text-base mb-6 text-center">
            Veuillez lire attentivement ces conditions avant d'utiliser notre
            service.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            1. ACCEPTATION DES CONDITIONS
          </h4>
          <p className="mb-6">
            En utilisant notre service d'analyse de peau par intelligence
            artificielle, vous acceptez d'être lié par les présentes Conditions
            d'Utilisation. Si vous n'acceptez pas ces conditions, veuillez ne
            pas utiliser notre service.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            2. LIMITATION DE RESPONSABILITÉ
          </h4>
          <p className="mb-3">Notre service d'analyse de peau:</p>
          <ul className="mb-4 space-y-2 pl-6">
            <li>
              <strong>N'est pas un diagnostic médical</strong> et ne remplace en
              aucun cas la consultation d'un professionnel de santé qualifié.
            </li>
            <li>
              <strong>Peut comporter des erreurs ou des imprécisions</strong>{" "}
              dans l'analyse et les recommandations.
            </li>
            <li>
              <strong>Est fourni "tel quel"</strong> sans garantie d'aucune
              sorte, expresse ou implicite.
            </li>
          </ul>
          <p className="mb-6">
            Nous ne saurions être tenus responsables des décisions prises sur la
            base des résultats fournis par notre service.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            3. PROPRIÉTÉ INTELLECTUELLE
          </h4>
          <p className="mb-6">
            Tout le contenu généré par notre service, y compris les analyses et
            recommandations, est protégé par des droits de propriété
            intellectuelle et ne peut être reproduit sans notre autorisation
            expresse.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            4. COLLECTE ET UTILISATION DES DONNÉES
          </h4>
          <p className="mb-3">
            Lorsque vous téléchargez une image de votre visage ou de votre peau,
            vous acceptez que cette image soit:
          </p>
          <ul className="mb-6 space-y-2 pl-6">
            <li>
              Sauvegardée sur nos serveurs pour des fins d'analyse et
              d'amélioration de notre modèle d'intelligence artificielle.
            </li>
            <li>
              Analysée par notre système automatisé pour identifier les
              problèmes de peau potentiels.
            </li>
            <li>
              Utilisée de manière anonymisée pour améliorer la précision de nos
              algorithmes et former nos systèmes.
            </li>
            <li>
              Conservée pour une durée maximale de 12 mois, après quoi elle sera
              automatiquement supprimée de nos serveurs.
            </li>
          </ul>
          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            5. CONFIDENTIALITÉ ET SÉCURITÉ
          </h4>
          <p className="mb-6">
            Nous prenons la sécurité de vos données très au sérieux. Vos images
            sont stockées sur des serveurs sécurisés et ne sont accessibles qu'à
            notre personnel autorisé à des fins de maintenance et d'amélioration
            du service.
          </p>
          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            6. MODIFICATIONS DES CONDITIONS
          </h4>
          <p className="mb-3">
            Nous nous réservons le droit de modifier ces conditions à tout
            moment, sans préavis et à notre seule discrétion. Les modifications
            entrent en vigueur dès leur publication sur notre site et
            s'appliquent à toutes les activités effectuées après la date de
            publication.
          </p>
          <p className="mb-3">
            Il est de votre responsabilité de consulter régulièrement nos
            conditions d'utilisation pour prendre connaissance des
            modifications. Votre utilisation continue de notre service après la
            publication des modifications constitue votre acceptation de ces
            modifications.
          </p>
          <p className="mb-6">
            Dans certains cas, nous pouvons vous informer des modifications
            importantes par e-mail ou par une notification sur notre plateforme,
            mais nous ne sommes pas tenus de le faire. Si vous n'acceptez pas
            les nouvelles conditions, vous devez cesser d'utiliser notre
            service. Toute utilisation du service après la modification des
            conditions sera soumise aux conditions modifiées.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            7. UTILISATEURS MINEURS
          </h4>
          <p className="mb-3">
            Si vous avez moins de 18 ans, vous devez obtenir le consentement
            d'un parent ou tuteur légal avant d'utiliser notre service. Notre
            service n'est pas destiné aux personnes âgées de moins de 13 ans,
            conformément aux dispositions du Règlement Général sur la Protection
            des Données (RGPD) et autres législations applicables.
          </p>
          <p className="mb-3">
            Les parents et tuteurs légaux sont responsables de la supervision
            des activités des mineurs sur notre plateforme. Ils doivent
            s'assurer que les mineurs comprennent les implications de l'analyse
            de la peau et du partage de leurs images.
          </p>
          <p className="mb-6">
            Nous nous réservons le droit de demander une vérification de l'âge à
            tout moment et de suspendre ou résilier l'accès au service si nous
            avons des raisons de croire qu'un utilisateur n'a pas l'âge requis
            ou n'a pas obtenu le consentement parental nécessaire. Si vous êtes
            parent ou tuteur légal et découvrez qu'un mineur sous votre
            responsabilité utilise notre service sans votre consentement,
            veuillez nous contacter immédiatement.
          </p>

          <h4
            className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
            style={{
              borderColor: `${brandColors.primary}40`,
              color: brandColors.secondary,
            }}
          >
            8. CONTACT
          </h4>
          <p className="mb-8">
            Pour toute question concernant ces conditions ou pour exercer vos
            droits relatifs à vos données, veuillez nous contacter à l'adresse
            glamflowskincare@gmail.com.
          </p>

          <div
            className="mt-10 mb-6 p-4 bg-gray-50 border-l-4 rounded-md text-center"
            style={{ borderColor: brandColors.primary }}
          >
            <p className="font-medium text-base">
              En cliquant sur "J'accepte", vous confirmez avoir lu, compris et
              accepté l'ensemble de ces conditions.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8 px-4">
          <Button
            onClick={rejectTerms}
            className="flex-1 py-3"
            variant="outline"
            type="button" // Explicitly set button type
          >
            Je refuse
          </Button>
          <Button
            onClick={acceptTerms}
            className="flex-1 py-3 text-base font-medium"
            style={{ backgroundColor: brandColors.primary }}
            type="button" // Explicitly set button type
          >
            J'accepte
          </Button>
        </div>
      </div>
    </div>
  );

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

      // Adapter la structure des données pour le nouveau backend YOLO
      if (!data.success) {
        throw new Error(data.message || "Erreur lors de l'analyse de l'image");
      }

      // Passer directement les données du backend au composant de résultats
      // et transmettre l'URL de l'image originale pour l'annotation
      onAnalysisComplete(data, previewUrl);

      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      console.error("Error analyzing image:", err);
      setError(
        err.message ||
          "Erreur lors de l'analyse de l'image. Veuillez réessayer."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6 mb-8 md:mb-10 bg-white shadow-sm rounded-xl">
      <div className="text-center mb-4 sm:mb-6 relative">
        <div className="flex items-center justify-center">
          {" "}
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
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg relative">
            <button
              onClick={toggleInstructions}
              className="absolute right-4 top-4 text-gray-500 hover:text-gray-800"
              aria-label="Fermer"
            >
              <X size={20} />
            </button>
            <h3
              className="text-xl font-semibold mb-4"
              style={{ color: brandColors.primary }}
            >
              Instructions pour la photo ({currentInstructionIndex + 1}/
              {instructionsList.length})
            </h3>

            <div className="h-full mb-6">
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
                      {loadingImages.good && <ImageSkeleton type="good" />}
                      <Image
                        src={instructionsList[currentInstructionIndex].goodImg}
                        alt={instructionsList[currentInstructionIndex].goodAlt}
                        fill
                        loading="eager"
                        className={`object-cover ${loadingImages.good ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                        onLoad={() => setLoadingImages(prev => ({ ...prev, good: false }))}
                        priority={currentInstructionIndex === 0}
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
                      {loadingImages.bad && <ImageSkeleton type="bad" />}
                      <Image
                        src={instructionsList[currentInstructionIndex].badImg}
                        alt={instructionsList[currentInstructionIndex].badAlt}
                        fill
                        loading="eager"
                        className={`object-cover ${loadingImages.bad ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                        onLoad={() => setLoadingImages(prev => ({ ...prev, bad: false }))}
                        priority={currentInstructionIndex === 0}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-red-400 text-white text-xs px-2 py-0.5 text-center">
                        À éviter
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center space-x-1 mb-6">
              {instructionsList.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 rounded-full transition-all ${
                    index === currentInstructionIndex
                      ? "w-6 bg-blue-500"
                      : "w-2 bg-gray-300"
                  }`}
                  style={{
                    backgroundColor:
                      index === currentInstructionIndex
                        ? brandColors.primary
                        : "#e5e7eb",
                  }}
                />
              ))}
            </div>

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

      {showTerms && <TermsAndConditions />}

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
            <FaceGuide />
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
