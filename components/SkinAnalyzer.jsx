"use client"

import { useState, useRef, useCallback } from "react"
import Image from "next/image"
import { Camera, Upload, X, RefreshCw, Check, AlertCircle, Sparkles } from "lucide-react"
import ProductRecommendations from "./ProductRecommendations"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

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
    if (!selectedImage) {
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

      setPrediction(data)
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
    return Object.entries(probabilities).map(([type, probability]) => (
      <div key={type}>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium">{type}</span>
          <span className="text-sm font-semibold">{probability.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${type === activePrediction ? "bg-[#f8b9b5]" : "bg-[#7da9d3]"}`}
            style={{ width: `${probability}%` }}
          ></div>
        </div>
      </div>
    ))
  }

  return (
    <div className="max-w-4xl max-md:w-full mx-auto p-6">
      <div className="bg-white rounded-3xl shadow-lg p-6 md:p-8 border border-[#f8b9b5]/30">
        <div className="flex items-center justify-center mb-8">
          <div className="bg-[#f8b9b5]/20 rounded-full p-2 mr-3">
            <Sparkles size={24} className="text-[#f8b9b5]" />
          </div>
          <h2 className="text-3xl font-bold text-center text-gray-800 tracking-tight">
            Analyseur de Type <span className="text-[#7da9d3]">de Peau</span>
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
                className="bg-[#f8b9b5] hover:bg-[#f8b9b5]/80 text-white font-medium py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <Upload size={20} /> Choisir une Image
              </button>
              <button
                onClick={startCamera}
                className="bg-[#7da9d3] hover:bg-[#7da9d3]/80 text-white font-medium py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <Camera size={20} /> Prendre une Photo
              </button>
              <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            </div>
          </div>
        )}

        {cameraMode && (
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-lg border-4 border-[#f8b9b5]/30">
              <video ref={videoRef} autoPlay playsInline className="w-full aspect-square object-cover rounded-2xl" />
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                <button
                  onClick={captureImage}
                  className="bg-white bg-opacity-90 hover:bg-opacity-100 text-[#f8b9b5] p-3 rounded-full shadow-lg transition-all border border-[#f8b9b5]/30"
                >
                  <Check size={24} />
                </button>
                <button
                  onClick={stopCamera}
                  className="bg-white bg-opacity-90 hover:bg-opacity-100 text-[#7da9d3] p-3 rounded-full shadow-lg transition-all border border-[#7da9d3]/30"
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
              <div className="aspect-square relative rounded-3xl overflow-hidden shadow-lg border-4 border-[#f8b9b5]/30">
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
                className={`bg-gradient-to-r from-[#f8b9b5] to-[#7da9d3] text-white font-medium py-2 px-5 rounded-full transition-all flex items-center gap-2 shadow-md ${
                  isLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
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
        )}

        {prediction && (
          <>
            <div className="mt-8 space-y-6">
              {/* Skin Type Results */}
              <div className="bg-gradient-to-r from-[#f8b9b5]/10 to-[#7da9d3]/10 rounded-3xl p-6 shadow-inner">
                <h3 className="text-2xl font-bold text-center mb-6 text-[#7da9d3]">✨ Type de Peau ✨</h3>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#f8b9b5]/30">
                  <div className="text-center mb-8">
                    <p className="text-xl mb-2">
                      Type de peau détecté :{" "}
                      <span className="font-bold text-[#7da9d3]">{prediction.skin_type.prediction}</span>
                    </p>
                    <p className="text-gray-600">Niveau de confiance : {prediction.skin_type.confidence}%</p>
                  </div>

                  <div className="space-y-4">
                    {renderProbabilityBars(prediction.skin_type.probabilities, prediction.skin_type.prediction)}
                  </div>

                  <div className="mt-6 p-4 bg-[#7da9d3]/10 rounded-xl text-sm">
                    <p className="font-medium mb-2 flex items-center gap-2">
                      <Sparkles size={16} className="text-[#f8b9b5]" />
                      Recommandation
                    </p>
                    <p>{prediction.recommendations.skin_type}</p>
                  </div>
                </div>
              </div>

              {/* Skin Condition Results */}
              <div className="bg-gradient-to-r from-[#7da9d3]/10 to-[#f8b9b5]/10 rounded-3xl p-6 shadow-inner">
                <h3 className="text-2xl font-bold text-center mb-6 text-[#f8b9b5]">🔍 Condition de la Peau 🔍</h3>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#7da9d3]/30">
                  <div className="text-center mb-8">
                    <p className="text-xl mb-2">
                      Condition détectée :{" "}
                      <span className="font-bold text-[#f8b9b5]">{prediction.skin_disease.prediction}</span>
                    </p>
                    <p className="text-gray-600">Niveau de confiance : {prediction.skin_disease.confidence}%</p>
                  </div>

                  <div className="space-y-4">
                    {renderProbabilityBars(prediction.skin_disease.probabilities, prediction.skin_disease.prediction)}
                  </div>

                  <div className="mt-6 p-4 bg-[#f8b9b5]/10 rounded-xl text-sm">
                    <p className="font-medium mb-2 flex items-center gap-2">
                      <Sparkles size={16} className="text-[#7da9d3]" />
                      Recommandation
                    </p>
                    <p>{prediction.recommendations.skin_disease}</p>
                  </div>
                </div>
              </div>

              {/* Detailed Analysis Section */}
              <div className="bg-gradient-to-r from-[#f8b9b5]/10 to-[#7da9d3]/10 rounded-3xl p-6 shadow-inner">
                <h3 className="text-2xl font-bold text-center mb-6 text-gray-800 flex items-center justify-center gap-2">
                  <span className="bg-[#f8b9b5]/20 rounded-full p-1.5">
                    <Sparkles size={20} className="text-[#7da9d3]" />
                  </span>
                  📋 Analyse Détaillée
                </h3>

                {/* Interpretation */}
                <div className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-[#f8b9b5]/30 transition-all duration-300 hover:shadow-md">
                  <button
                    onClick={() => setShowInterpretation(!showInterpretation)}
                    className="w-full flex justify-between items-center py-1"
                  >
                    <span className="font-bold text-[#7da9d3] flex items-center gap-2">
                      <div className="bg-[#7da9d3]/10 rounded-full p-1.5">
                        <AlertCircle size={16} className="text-[#7da9d3]" />
                      </div>
                      Interprétation des Résultats
                    </span>
                    <span
                      className={`text-[#7da9d3] transition-transform duration-300 ${showInterpretation ? "rotate-180" : ""}`}
                    >
                      ▼
                    </span>
                  </button>
                  <div
                    className={`mt-4 text-gray-600 overflow-hidden transition-all duration-300 ${
                      showInterpretation ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="p-4 bg-[#7da9d3]/5 rounded-xl">{prediction.ai_analysis.interpretation}</div>
                  </div>
                </div>

                {/* Conseils */}
                <div className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-[#7da9d3]/30 transition-all duration-300 hover:shadow-md">
                  <button
                    onClick={() => setShowDetailedAnalysis(!showDetailedAnalysis)}
                    className="w-full flex justify-between items-center py-1"
                  >
                    <span className="font-bold text-[#f8b9b5] flex items-center gap-2">
                      <div className="bg-[#f8b9b5]/10 rounded-full p-1.5">
                        <Sparkles size={16} className="text-[#f8b9b5]" />
                      </div>
                      Conseils Personnalisés
                    </span>
                    <span
                      className={`text-[#f8b9b5] transition-transform duration-300 ${showDetailedAnalysis ? "rotate-180" : ""}`}
                    >
                      ▼
                    </span>
                  </button>
                  <div
                    className={`mt-4 text-gray-600 overflow-hidden transition-all duration-300 ${
                      showDetailedAnalysis ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="p-4 bg-[#f8b9b5]/5 rounded-xl">{prediction.ai_analysis.conseils}</div>
                  </div>
                </div>

                {/* Routine */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#f8b9b5]/30 transition-all duration-300 hover:shadow-md">
                  <button
                    onClick={() => setShowRoutine(!showRoutine)}
                    className="w-full flex justify-between items-center py-1"
                  >
                    <span className="font-bold text-[#7da9d3] flex items-center gap-2">
                      <div className="bg-[#7da9d3]/10 rounded-full p-1.5">
                        <Check size={16} className="text-[#7da9d3]" />
                      </div>
                      Routine Quotidienne Recommandée
                    </span>
                    <span
                      className={`text-[#7da9d3] transition-transform duration-300 ${showRoutine ? "rotate-180" : ""}`}
                    >
                      ▼
                    </span>
                  </button>
                  <div
                    className={`mt-4 text-gray-600 overflow-hidden transition-all duration-300 ${
                      showRoutine ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="p-4 bg-[#7da9d3]/5 rounded-xl">{prediction.ai_analysis.routine}</div>
                  </div>
                </div>
              </div>
            </div>

            <ProductRecommendations
              skinType={prediction.skin_type.prediction}
              skinCondition={prediction.skin_disease.prediction}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default SkinAnalyzer

