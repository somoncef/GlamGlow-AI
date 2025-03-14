'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Camera, Upload, X, RefreshCw, Check, AlertCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const SkinAnalyzer = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cameraMode, setCameraMode] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPrediction(null);
      setError(null);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedImage);

      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Server responded with an error');
      }

      const data = await response.json();
      setPrediction(data);
    } catch (err) {
      console.error('Error analyzing image:', err);
      setError('Error analyzing image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      setCameraMode(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Cannot access camera. Please allow camera access or use file upload instead.');
      setCameraMode(false);
    }
  };

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
          setSelectedImage(file);
          setPreviewUrl(URL.createObjectURL(file));
          setPrediction(null);
          setError(null);
          stopCamera();
        },
        'image/jpeg',
        0.9
      );
    }
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraMode(false);
  };

  const resetAnalysis = () => {
    setPreviewUrl(null);
    setPrediction(null);
    setSelectedImage(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Skin Type Analyzer
        </h2>

        {!cameraMode && !previewUrl && (
          <div className="space-y-6">
            <p className="text-center text-gray-600">
              Upload a clear photo of your skin or take a photo to determine your skin type.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button
                onClick={() => fileInputRef.current.click()}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Upload size={20} /> Choose Image
              </button>
              <button
                onClick={startCamera}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Camera size={20} /> Take Photo
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>
        )}

        {cameraMode && (
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-md rounded-xl overflow-hidden shadow-lg">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full aspect-square object-cover rounded-xl"
              />
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                <button
                  onClick={captureImage}
                  className="bg-white bg-opacity-80 hover:bg-opacity-100 text-green-500 p-3 rounded-full shadow-lg transition-all"
                >
                  <Check size={24} />
                </button>
                <button
                  onClick={stopCamera}
                  className="bg-white bg-opacity-80 hover:bg-opacity-100 text-red-500 p-3 rounded-full shadow-lg transition-all"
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
              <div className="aspect-square relative rounded-xl overflow-hidden shadow-lg">
                <Image
                  src={previewUrl}
                  alt="Preview"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 500px"
                />
              </div>
            </div>

            <div className="flex gap-4 flex-wrap justify-center">
              <button
                onClick={resetAnalysis}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-5 rounded-lg transition-all flex items-center gap-2"
              >
                <RefreshCw size={18} /> Change Photo
              </button>
              <button
                onClick={analyzeImage}
                disabled={isLoading}
                className={`bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-5 rounded-lg transition-all flex items-center gap-2 ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  'Analyze Skin Type'
                )}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-3">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {prediction && (
          <div className="mt-8 bg-gray-50 rounded-xl p-6 shadow-inner">
            <h3 className="text-2xl font-bold text-center mb-6">Analysis Results</h3>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="text-center mb-8">
                <p className="text-xl mb-2">
                  Your skin type is:{' '}
                  <span className="font-bold text-emerald-600 uppercase">
                    {prediction.prediction}
                  </span>
                </p>
                <p className="text-gray-600">
                  Confidence: {prediction.confidence}%
                </p>
              </div>

              <h4 className="font-semibold text-center mb-4 text-gray-700">
                Probability Distribution
              </h4>
              <div className="space-y-4">
                {Object.entries(prediction.all_probabilities).map(([type, probability]) => (
                  <div key={type}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium capitalize">{type}</span>
                      <span className="text-sm font-semibold">{probability}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className={`h-2.5 rounded-full ${
                          type === prediction.prediction
                            ? 'bg-emerald-500'
                            : 'bg-blue-500'
                        }`}
                        style={{ width: `${probability}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
                <p className="font-medium mb-2">What does this mean?</p>
                {prediction.prediction === 'dry' && (
                  <p>
                    Dry skin tends to feel tight and may appear flaky. Focus on hydrating products
                    and avoid harsh cleansers.
                  </p>
                )}
                {prediction.prediction === 'normal' && (
                  <p>
                    Normal skin is well-balanced - not too oily or dry. Maintain your skin with
                    gentle cleansing and regular moisturizing.
                  </p>
                )}
                {prediction.prediction === 'oily' && (
                  <p>
                    Oily skin produces excess sebum, giving a shiny appearance. Look for oil-free,
                    non-comedogenic products and gentle exfoliation.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SkinAnalyzer;
