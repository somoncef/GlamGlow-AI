import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";

export default function InstructionsModal({
  instructionsList,
  currentInstructionIndex,
  setCurrentInstructionIndex,
  toggleInstructions,
  brandColors,
}) {
  const [loadingImages, setLoadingImages] = useState({ good: true, bad: true });

  const goToNextInstruction = () => {
    setCurrentInstructionIndex((prev) =>
      Math.min(prev + 1, instructionsList.length - 1)
    );
  };

  const goToPreviousInstruction = () => {
    setCurrentInstructionIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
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
                    onLoad={() => setLoadingImages((prev) => ({ ...prev, good: false }))}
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
                    onLoad={() => setLoadingImages((prev) => ({ ...prev, bad: false }))}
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
  );
}

const ImageSkeleton = ({ type }) => {
  const isGood = type === "good";
  const backgroundColor = isGood ? "bg-green-50" : "bg-red-50";
  const borderColor = isGood ? "border-green-200" : "border-red-200";
  const iconColor = isGood ? "#38a169" : "#f56565";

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
            <svg
              className="h-6 w-6"
              style={{ color: iconColor }}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 10h11M9 21V3m0 0L3 10m6-7l6 7"
              />
            </svg>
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
