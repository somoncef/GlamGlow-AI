"use client"

import { useState, useRef, useCallback } from "react"
import Image from "next/image"
import { Camera, Upload, X, RefreshCw, Check, AlertCircle, Sparkles } from "lucide-react"
import ProductRecommendations from "./ProductRecommendations"
import { getBrandColors } from "@/lib/brandConfig"

const API_URL = "http://localhost:5000"

const SkinAnalyzer = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [cameraMode, setCameraMode] = useState(false)
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false)
  const [showRoutine, setShowRoutine] = useState(false)
  const [showInterpretation, setShowInterpretation] = useState(false)
  const [showAllProbabilities, setShowAllProbabilities] = useState(false)
  const brandColors = getBrandColors()

  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedImage(file)
      setPreviewUrl(URL.createObjectURL(file))
      setPrediction(null)
      setError(null)
    }
  }  
  const analyzeImage = async () => {
    if (!selectedImage && !previewUrl) {
      setError("Veuillez d'abord sélectionner une image")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", selectedImage)

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 400 && data.error) {
          throw new Error(data.error)
        }
        throw new Error("Server responded with an error")
      }

      // Transform the new API response format to match the component's expected structure
      const transformedData = {
        skin_disease: {
          prediction: data.prediction.label,
          confidence: data.prediction.confidence,
          probabilities: data.prediction.all_probabilities,
        },
        skin_type: {
          prediction: "Non détecté", // The new API doesn't provide skin type
          confidence: 0,
          probabilities: {},
        },
        ai_analysis: data.ai_analysis,
        recommendations: {
          skin_disease: "Voir les conseils personnalisés ci-dessous",
          skin_type: "Voir les conseils personnalisés ci-dessous",
        },
      }

      setPrediction(transformedData)
      setShowAllProbabilities(false)
    } catch (err) {
      console.error("Error analyzing image:", err)
      setError(err.message || "Erreur lors de l'analyse de l'image. Veuillez réessayer.")
    } finally {
      setIsLoading(false)
    }
  }

  const startCamera = async () => {
    try {
      setCameraMode(true)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setError(
        "Impossible d'accéder à la caméra. Veuillez autoriser l'accès à la caméra ou utiliser le téléchargement de fichier.",
      )
      setCameraMode(false)
    }
  }

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      canvas.toBlob(
        (blob) => {
          const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" })
          setSelectedImage(file)
          setPreviewUrl(URL.createObjectURL(file))
          setPrediction(null)
          setError(null)
          stopCamera()
        },
        "image/jpeg",
        0.9,
      )
    }
  }, [])

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setCameraMode(false)
  }

  const resetAnalysis = () => {
    setPreviewUrl(null)
    setPrediction(null)
    setSelectedImage(null)
    setError(null)
  }
  const renderProbabilityBars = (probabilities, activePrediction) => {
    // Sort probabilities by value (highest first)
    const sortedProbabilities = Object.entries(probabilities).sort((a, b) => b[1] - a[1])

    // Determine which entries to show
    const entriesToShow = showAllProbabilities ? sortedProbabilities : sortedProbabilities.slice(0, 3)

    // Check if there are more entries to show
    const hasMoreEntries = sortedProbabilities.length > 3

    return (
      <>
        {entriesToShow.map(([type, probability]) => (
          <div key={type}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium">{type}</span>
              <span className="text-sm font-semibold">{probability}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full ${type === activePrediction ? "bg-primary" : "bg-secondary"}`}
                style={{
                  width: `${probability}%`,
                  backgroundColor: type === activePrediction ? brandColors.primary : brandColors.secondary,
                }}
              ></div>
            </div>
          </div>
        ))}

        {hasMoreEntries && (
          <button
            onClick={() => setShowAllProbabilities(!showAllProbabilities)}
            className="mt-4 text-sm font-medium text-center w-full py-2 px-4 rounded-lg transition-all"
            style={{
              color: brandColors.primary,
              backgroundColor: `${brandColors.primary}10`,
            }}
          >
            {showAllProbabilities ? "Afficher moins" : "Afficher plus de détails"}
          </button>
        )}
      </>
    )
  }

  return (
    <div className="max-w-4xl max-md:w-full mx-auto p-6">
      <div
        className="bg-white rounded-3xl shadow-lg p-6 md:p-8 border border-primary/30"
        style={{ borderColor: `${brandColors.primary}30` }}
      >
        <div className="flex items-center justify-center mb-8">
          <div className="rounded-full p-2 mr-3" style={{ backgroundColor: `${brandColors.primary}20` }}>
            <Sparkles size={24} style={{ color: brandColors.primary }} />
          </div>
          <h2 className="text-3xl font-bold text-center text-gray-800 tracking-tight">
            Analyseur de Type <span style={{ color: brandColors.secondary }}>de Peau</span>
          </h2>
        </div>
        {!cameraMode && !previewUrl && (
          <div className="space-y-6">
            <p className="text-center text-gray-600 font-light">
              Téléchargez une photo claire de votre peau ou prenez une photo pour déterminer votre type de peau.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button
                onClick={() => fileInputRef.current.click()}
                className="text-white font-medium py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-md"
                style={{ backgroundColor: brandColors.primary }}
              >
                <Upload size={20} /> Choisir une Image
              </button>
              <button
                onClick={startCamera}
                className="text-white font-medium py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-md"
                style={{ backgroundColor: brandColors.secondary }}
              >
                <Camera size={20} /> Prendre une Photo
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/jpeg,image/png,image/jpg,image/webp,image/heic"
                className="hidden"
              />
            </div>
          </div>
        )}
        {cameraMode && (
          <div className="flex flex-col items-center">
            <div
              className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-lg border-4"
              style={{ borderColor: `${brandColors.primary}30` }}
            >
              <video ref={videoRef} autoPlay playsInline className="w-full aspect-square object-cover rounded-2xl" />
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                <button
                  onClick={captureImage}
                  className="bg-white bg-opacity-90 hover:bg-opacity-100 text-primary p-3 rounded-full shadow-lg transition-all border"
                  style={{ borderColor: `${brandColors.primary}30`, color: brandColors.primary }}
                >
                  <Check size={24} />
                </button>
                <button
                  onClick={stopCamera}
                  className="bg-white bg-opacity-90 hover:bg-opacity-100 text-secondary p-3 rounded-full shadow-lg transition-all border"
                  style={{ borderColor: `${brandColors.secondary}30`, color: brandColors.secondary }}
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}
        {previewUrl && (
          <div className="flex flex-col items-center gap-6">
            <div className="relative w-full max-w-md">
              <div
                className="aspect-square relative rounded-3xl overflow-hidden shadow-lg border-4"
                style={{ borderColor: `${brandColors.primary}30` }}
              >
                <Image
                  src={previewUrl || "/placeholder.svg"}
                  alt="Aperçu"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 500px"
                />
              </div>
            </div>

            <div className="flex gap-4 flex-wrap justify-center">
              <button
                onClick={resetAnalysis}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-5 rounded-full transition-all flex items-center gap-2 border border-gray-200"
              >
                <RefreshCw size={18} /> Changer la Photo
              </button>
              <button
                onClick={analyzeImage}
                disabled={isLoading}
                className={`text-white font-medium py-2 px-5 rounded-full transition-all flex items-center gap-2 shadow-md ${
                  isLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
                style={{
                  background: `linear-gradient(to right, ${brandColors.primary}, ${brandColors.secondary})`,
                }}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Analyse en cours...
                  </>
                ) : (
                  "Analyser le Type de Peau"
                )}
              </button>
            </div>
          </div>
        )}
        {error && (
          <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}{" "}
        {prediction && (
          <>
            <div className="mt-8 space-y-6">
              {/* Skin Condition Results (Main Result) */}
              <div
                className="rounded-3xl p-6 shadow-inner"
                style={{
                  background: `linear-gradient(to right, ${brandColors.secondary}10, ${brandColors.primary}10)`,
                }}
              >
                <h3 className="text-2xl font-bold text-center mb-6" style={{ color: brandColors.primary }}>
                  🔍 Analyse de la Peau 🔍
                </h3>
                <div
                  className="bg-white rounded-2xl p-6 shadow-sm border"
                  style={{ borderColor: `${brandColors.secondary}30` }}
                >
                  <div className="text-center mb-8">
                    <p className="text-xl mb-2">
                      Condition détectée :{" "}
                      <span className="font-bold" style={{ color: brandColors.primary }}>
                        {prediction.skin_disease.prediction}
                      </span>
                    </p>
                    <p className="text-gray-600">Niveau de confiance : {prediction.skin_disease.confidence}%</p>
                  </div>

                  <div className="space-y-4">
                    {renderProbabilityBars(prediction.skin_disease.probabilities, prediction.skin_disease.prediction)}
                  </div>

                  <div className="mt-6 p-4 rounded-xl text-sm" style={{ backgroundColor: `${brandColors.primary}10` }}>
                    <p className="font-medium mb-2 flex items-center gap-2">
                      <Sparkles size={16} style={{ color: brandColors.secondary }} />
                      Recommandation
                    </p>
                    <p>{prediction.recommendations.skin_disease}</p>
                  </div>
                </div>
              </div>{" "}
              {/* Detailed Analysis Section */}
              <div
                className="rounded-3xl p-6 shadow-inner"
                style={{
                  background: `linear-gradient(to right, ${brandColors.primary}10, ${brandColors.secondary}10)`,
                }}
              >
                <h3 className="text-2xl font-bold text-center mb-6 text-gray-800 flex items-center justify-center gap-2">
                  <span className="rounded-full p-1.5" style={{ backgroundColor: `${brandColors.primary}20` }}>
                    <Sparkles size={20} style={{ color: brandColors.secondary }} />
                  </span>
                  📋 Analyse Détaillée
                </h3>

                {/* Interpretation */}
                <div
                  className="bg-white rounded-2xl mb-4 shadow-sm border transition-all duration-300 hover:shadow-md overflow-hidden"
                  style={{ borderColor: `${brandColors.primary}30` }}
                >
                  <button
                    onClick={() => setShowInterpretation(!showInterpretation)}
                    className="w-full flex justify-between items-center p-5"
                    style={{
                      background: showInterpretation
                        ? `linear-gradient(to right, ${brandColors.secondary}15, ${brandColors.primary}15)`
                        : "white",
                    }}
                  >
                    <span className="font-bold flex items-center gap-2" style={{ color: brandColors.secondary }}>
                      <div className="rounded-full p-1.5" style={{ backgroundColor: `${brandColors.secondary}15` }}>
                        <AlertCircle size={18} style={{ color: brandColors.secondary }} />
                      </div>
                      Interprétation des Résultats
                    </span>
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-300"
                      style={{
                        backgroundColor: `${brandColors.secondary}15`,
                        transform: showInterpretation ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    >
                      <span style={{ color: brandColors.secondary }}>▼</span>
                    </div>
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{
                      maxHeight: showInterpretation ? "500px" : "0",
                      opacity: showInterpretation ? "1" : "0",
                    }}
                  >
                    <div className="p-5 text-gray-600">
                      <div className="p-4 rounded-xl" style={{ backgroundColor: `${brandColors.secondary}5` }}>
                        {prediction.ai_analysis.interpretation}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conseils */}
                <div
                  className="bg-white rounded-2xl mb-4 shadow-sm border transition-all duration-300 hover:shadow-md overflow-hidden"
                  style={{ borderColor: `${brandColors.secondary}30` }}
                >
                  <button
                    onClick={() => setShowDetailedAnalysis(!showDetailedAnalysis)}
                    className="w-full flex justify-between items-center p-5"
                    style={{
                      background: showDetailedAnalysis
                        ? `linear-gradient(to right, ${brandColors.primary}15, ${brandColors.secondary}15)`
                        : "white",
                    }}
                  >
                    <span className="font-bold flex items-center gap-2" style={{ color: brandColors.primary }}>
                      <div className="rounded-full p-1.5" style={{ backgroundColor: `${brandColors.primary}15` }}>
                        <Sparkles size={18} style={{ color: brandColors.primary }} />
                      </div>
                      Conseils Personnalisés
                    </span>
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-300"
                      style={{
                        backgroundColor: `${brandColors.primary}15`,
                        transform: showDetailedAnalysis ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    >
                      <span style={{ color: brandColors.primary }}>▼</span>
                    </div>
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{
                      maxHeight: showDetailedAnalysis ? "500px" : "0",
                      opacity: showDetailedAnalysis ? "1" : "0",
                    }}
                  >
                    <div className="p-5 text-gray-600">
                      <div className="p-4 rounded-xl" style={{ backgroundColor: `${brandColors.primary}5` }}>
                        {prediction.ai_analysis.conseils}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Routine */}
                <div
                  className="bg-white rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-md overflow-hidden"
                  style={{ borderColor: `${brandColors.primary}30` }}
                >
                  <button
                    onClick={() => setShowRoutine(!showRoutine)}
                    className="w-full flex justify-between items-center p-5"
                    style={{
                      background: showRoutine
                        ? `linear-gradient(to right, ${brandColors.secondary}15, ${brandColors.primary}15)`
                        : "white",
                    }}
                  >
                    <span className="font-bold flex items-center gap-2" style={{ color: brandColors.secondary }}>
                      <div className="rounded-full p-1.5" style={{ backgroundColor: `${brandColors.secondary}15` }}>
                        <Check size={18} style={{ color: brandColors.secondary }} />
                      </div>
                      Routine Quotidienne Recommandée
                    </span>
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-300"
                      style={{
                        backgroundColor: `${brandColors.secondary}15`,
                        transform: showRoutine ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    >
                      <span style={{ color: brandColors.secondary }}>▼</span>
                    </div>
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{
                      maxHeight: showRoutine ? "500px" : "0",
                      opacity: showRoutine ? "1" : "0",
                    }}
                  >
                    <div className="p-5 text-gray-600">
                      <div className="p-4 rounded-xl" style={{ backgroundColor: `${brandColors.secondary}5` }}>
                        {prediction.ai_analysis.routine}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>{" "}
            <ProductRecommendations
              conditions={prediction.skin_disease.probabilities}
              mainCondition={prediction.skin_disease.prediction}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default SkinAnalyzer
