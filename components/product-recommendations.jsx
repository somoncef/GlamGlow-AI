"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Loader, Heart, Star, Info, Sparkles, Check, RefreshCw } from "lucide-react";
import { getBrandColors, getBrandConfig } from "@/lib/brandConfig";

// Format price function
const formatPrice = (price) => {
  if (!price) return "";
  const numericPrice = Number.parseFloat(price) / 100; // Adjust price by dividing by 100
  return `${numericPrice.toFixed(2)} MAD`;
};

export default function ProductRecommendations({ conditions, mainCondition }) {
  const [productsByCondition, setProductsByCondition] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingStates, setLoadingStates] = useState({});
  const [error, setError] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const brandColors = getBrandColors();
  const brand = getBrandConfig();
  const [favorites, setFavorites] = useState({});
  const [topConditions, setTopConditions] = useState([]);

  useEffect(() => {
    fetchRecommendedProducts();
  }, [conditions, mainCondition]);

  const fetchRecommendedProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      let topConditionsList = [];
      if (conditions && Object.keys(conditions).length > 0) {
        topConditionsList = Object.entries(conditions)
          .sort(([, valueA], [, valueB]) => valueB - valueA)
          .slice(0, 3)
          .map(([condition]) => condition);
      } else {
        topConditionsList = ["acné hormonale", "points noirs", "cernes sous les yeux"];
      }

      setTopConditions(topConditionsList);

      if (!activeTab && topConditionsList.length > 0) {
        setActiveTab(topConditionsList[0]);
      }

      const newLoadingStates = {};
      topConditionsList.forEach((condition) => {
        newLoadingStates[condition] = true;
      });
      setLoadingStates(newLoadingStates);

      const newProductsByCondition = {};

      await Promise.all(
        topConditionsList.map(async (condition) => {
          try {
            const response = await fetch("/api/get-products", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                condition: condition,
              }),
            });

            const data = await response.json();

            if (data.error) {
              throw new Error(data.error);
            }

            if (data.products && data.products.length > 0) {
              const productsWithCategories = data.products.map((product) => ({
                ...product,
                category: condition,
                rating: (3 + Math.random() * 2).toFixed(1),
                reviewCount: Math.floor(Math.random() * 500) + 10,
                benefits: ["Hydratation intense", "Sans parfum", "Testé dermatologiquement", "Ingrédients naturels"].slice(
                  0,
                  Math.floor(Math.random() * 3) + 2
                ),
              }));
              newProductsByCondition[condition] = productsWithCategories;
            } else {
              newProductsByCondition[condition] = [];
            }
          } catch (error) {
            console.error(`Error fetching products for ${condition}:`, error);
            newProductsByCondition[condition] = [];
          } finally {
            setLoadingStates((prev) => ({
              ...prev,
              [condition]: false,
            }));
          }
        })
      );

      setProductsByCondition(newProductsByCondition);
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Impossible de charger les produits. Veuillez réessayer plus tard.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const toggleProductSelection = (product) => {
    setSelectedProducts((prev) => {
      const isSelected = prev.some((p) => p.id === product.id);
      if (isSelected) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const addToCart = async () => {
    if (selectedProducts.length === 0) return;

    setLoading(true);
    try {
      const response = await fetch("/api/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          products: selectedProducts.map((product) => ({
            id: product.id,
            quantity: 1,
          })),
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error("Cart error:", data.error);
        setError("Erreur lors de l'ajout au panier");
        return;
      }

      if (data.success && data.cartUrl) {
        window.location.href = data.cartUrl;
      } else {
        setError("Impossible d'accéder au panier");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      setError("Erreur lors de l'ajout au panier");
    } finally {
      setLoading(false);
    }
  };

  const productsForActiveTab = activeTab ? productsByCondition[activeTab] || [] : [];
  const isLoadingActiveTab = loadingStates[activeTab] || false;

  if (loading && !Object.keys(productsByCondition).length) {
    return (
      <section className="mb-8 md:mb-10">
        <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
          <div className="flex flex-col items-center justify-center p-12 gap-3">
            <Loader className="animate-spin" style={{ color: brandColors.primary }} size={40} />
            <p className="text-gray-600 animate-pulse">Recherche des meilleurs produits pour votre peau...</p>
          </div>
        </Card>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-8 md:mb-10">
        <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
          <div
            className="text-center p-8 font-light rounded-xl border max-w-md mx-auto"
            style={{ backgroundColor: `${brandColors.primary}10`, borderColor: `${brandColors.primary}20` }}
          >
            <div className="flex justify-center mb-3">
              <div className="rounded-full p-3" style={{ backgroundColor: `${brandColors.primary}20` }}>
                <Info style={{ color: brandColors.primary }} size={24} />
              </div>
            </div>
            <p className="text-gray-700 font-medium mb-2">Produits non disponibles</p>
            <p className="text-gray-600">{error}</p>
            <div className="mt-4">
              <Button
                onClick={() => fetchRecommendedProducts()}
                className="text-xs sm:text-sm py-1.5 px-3 rounded-md"
                style={{ backgroundColor: brandColors.primary }}
                variant="secondary"
              >
                <RefreshCw className="mr-2 h-3.5 w-3.5" />
                Réessayer
              </Button>
            </div>
          </div>
        </Card>
      </section>
    );
  }

  if (!topConditions.length || Object.values(productsByCondition).flat().length === 0) {
    return (
      <section className="mb-8 md:mb-10">
        <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
          <div
            className="text-center p-8 font-light rounded-xl border max-w-md mx-auto"
            style={{ backgroundColor: `${brandColors.secondary}10`, borderColor: `${brandColors.secondary}20` }}
          >
            <div className="flex justify-center mb-3">
              <div className="rounded-full p-3" style={{ backgroundColor: `${brandColors.secondary}20` }}>
                <Info style={{ color: brandColors.secondary }} size={24} />
              </div>
            </div>
            <p className="text-gray-700 font-medium mb-2">Aucun produit disponible</p>
            <p className="text-gray-600">Nous n'avons pas pu trouver de produits correspondant à votre profil cutané.</p>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="mb-8 md:mb-10">
      <Card className="p-4 sm:p-6 bg-white shadow-sm rounded-xl">
        <div className="text-center mb-4">
          <div className="flex items-center justify-center mb-4">
            <div className="rounded-full p-2 mr-3" style={{ backgroundColor: `${brandColors.primary}20` }}>
              <Sparkles size={24} style={{ color: brandColors.primary }} />
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
              Produits <span style={{ color: brandColors.secondary }}>Recommandés</span>
            </h2>
          </div>
          <p className="text-gray-600 text-center mb-4 sm:mb-6 max-w-2xl mx-auto text-xs sm:text-sm">
            Basés sur l'analyse de votre peau, nous avons sélectionné ces produits pour répondre à vos principales
            préoccupations
          </p>
        </div>

        <div className="mb-6 overflow-x-auto">
          <div className="flex space-x-2 pb-2 min-w-max">
            {topConditions.map((condition) => (
              <button
                key={condition}
                onClick={() => setActiveTab(condition)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap
                  ${activeTab === condition 
                    ? 'text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200'
                  }`}
                style={{ 
                  backgroundColor: activeTab === condition ? brandColors.primary : undefined 
                }}
              >
                {condition}
                {loadingStates[condition] && (
                  <Loader className="inline-block ml-2 w-3 h-3 animate-spin" />
                )}
              </button>
            ))}
          </div>
        </div>

        {isLoadingActiveTab ? (
          <div className="flex justify-center p-12">
            <Loader className="animate-spin" style={{ color: brandColors.primary }} size={32} />
          </div>
        ) : productsForActiveTab.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {productsForActiveTab.map((product) => {
              const isSelected = selectedProducts.some((p) => p.id === product.id);

              return (
                <Card
                  key={product.id}
                  className="overflow-hidden border hover:shadow-md transition-shadow duration-300"
                  style={{ borderColor: `${brandColors.secondary}30` }}
                >
                  <div 
                    className="p-3 sm:p-4 flex items-center justify-center relative"
                    style={{ backgroundColor: `${brandColors.secondary}10` }}
                  >
                    <button
                      onClick={() => toggleFavorite(product.id)}
                      className="absolute top-2 right-2 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
                      aria-label={favorites[product.id] ? "Retirer des favoris" : "Ajouter aux favoris"}
                    >
                      <Heart
                        className={`h-5 w-5 ${favorites[product.id] ? "fill-pink-500 text-pink-500" : "text-gray-400"}`}
                      />
                    </button>
                    <div className="relative h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48">
                      <Image 
                        src={product.imageUrl || product.image || "/placeholder.svg"} 
                        alt={product.name || product.title} 
                        fill 
                        className="object-contain"
                      />
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <div 
                      className="inline-block px-2 py-1 text-xs rounded-full mb-2"
                      style={{ 
                        backgroundColor: `${brandColors.primary}20`,
                        color: brandColors.primary
                      }}
                    >
                      Pour : {product.category || product.issue || "Soins"}
                    </div>
                    <h3 
                      className="font-semibold text-base sm:text-lg mb-1"
                      style={{ color: brandColors.secondary }}
                    >
                      {product.name || product.title}
                    </h3>
                    <p className="text-gray-600 text-xs sm:text-sm mb-3 line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold" style={{ color: brandColors.primary }}>{ formatPrice(product.price)}</span>
                      <Button 
                        onClick={() => toggleProductSelection(product)} 
                        className={`
                          relative overflow-hidden text-sm py-1.5 px-4 h-auto 
                          rounded-full transition-all duration-300
                          flex items-center gap-1.5 font-medium
                          ${isSelected 
                            ? 'shadow-inner' 
                            : 'shadow-sm hover:shadow'
                          }
                        `}
                        style={{ 
                          backgroundColor: isSelected 
                            ? `${brandColors.primary}10` 
                            : brandColors.primary,
                          color: isSelected 
                            ? brandColors.primary 
                            : '#ffffff',
                          border: isSelected 
                            ? `1px solid ${brandColors.primary}` 
                            : 'none',
                          transform: isSelected ? 'scale(0.98)' : 'scale(1)',
                        }}
                      >
                        {isSelected ? (
                          <>
                            <span className="absolute inset-0 bg-gradient-to-r opacity-10"
                                  style={{ 
                                    background: `linear-gradient(45deg, transparent, ${brandColors.primary}40, transparent)`,
                                    animation: 'shine 2s infinite'
                                  }}></span>
                            <Check className="h-4 w-4" />
                            <span className="relative">Dans le panier</span>
                          </>
                        ) : (
                          <>
                            <span className="absolute inset-0 bg-gradient-to-r opacity-30"
                                  style={{ 
                                    background: `linear-gradient(45deg, transparent, rgba(255,255,255,0.3), transparent)`,
                                    animation: 'shine 1.5s infinite'
                                  }}></span>
                            <ShoppingCart className="h-4 w-4" />
                            <span className="relative">Ajouter</span>
                          </>
                        )}
                      </Button>
                      
                      <style jsx global>{`
                        @keyframes shine {
                          0% {
                            left: -100%;
                          }
                          100% {
                            left: 100%;
                          }
                        }
                      `}</style>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center p-8 font-light rounded-xl border max-w-md mx-auto" 
                style={{ backgroundColor: `${brandColors.secondary}10`, borderColor: `${brandColors.secondary}20` }}>
            <div className="flex justify-center mb-3">
              <div className="rounded-full p-3" style={{ backgroundColor: `${brandColors.secondary}20` }}>
                <Info style={{ color: brandColors.secondary }} size={24} />
              </div>
            </div>
            <p className="text-gray-700 font-medium mb-2">Aucun produit disponible</p>
            <p className="text-gray-600">Nous n'avons pas trouvé de produits pour "{activeTab}".</p>
          </div>
        )}

        {selectedProducts.length > 0 && (
          <div className="mt-8 flex justify-center">
            <Button
              onClick={addToCart}
              className="text-white py-3 px-8 rounded-full text-sm shadow-md flex items-center gap-2 hover:shadow-lg transition-all duration-300 hover:translate-y-[-1px]"
              style={{ 
                background: `linear-gradient(to right, ${brandColors.primary}, ${brandColors.secondary})` 
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={16} />
                  Traitement en cours...
                </>
              ) : (
                <>
                  <ShoppingCart size={18} />
                  Commander {selectedProducts.length} produit{selectedProducts.length > 1 ? "s" : ""} sélectionné{selectedProducts.length > 1 ? "s" : ""}
                </>
              )}
            </Button>
          </div>
        )}
      </Card>
    </section>
  );
}
