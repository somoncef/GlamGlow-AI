"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ShoppingCart, Loader, Heart, Star, Info, Check, ChevronRight, Sparkles } from "lucide-react"

const formatPrice = (price) => {
  if (!price) return ""
  const numericPrice = Number.parseFloat(price)
  return `${numericPrice.toFixed(2)} MAD`
}

export default function ProductRecommendations({ skinType, skinCondition }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedProducts, setSelectedProducts] = useState([])
  const [hoveredProduct, setHoveredProduct] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [expandedProduct, setExpandedProduct] = useState(null)

  useEffect(() => {
    if (skinType || skinCondition) {
      fetchRecommendedProducts()
    }
  }, [skinType, skinCondition])

  const fetchRecommendedProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/get-products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          skinType,
          skinCondition,
        }),
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Add category property to products for demo purposes
      const productsWithCategories = (data.products || []).map((product) => ({
        ...product,
        category: ["cleanser", "moisturizer", "serum", "sunscreen"][Math.floor(Math.random() * 4)],
        rating: (3 + Math.random() * 2).toFixed(1),
        reviewCount: Math.floor(Math.random() * 500) + 10,
        benefits: ["Hydratation intense", "Sans parfum", "Testé dermatologiquement", "Ingrédients naturels"].slice(
          0,
          Math.floor(Math.random() * 3) + 2,
        ),
      }))

      setProducts(productsWithCategories)
    } catch (error) {
      console.error("Error fetching products:", error)
      setError("Impossible de charger les produits. Veuillez réessayer plus tard.")
    } finally {
      setLoading(false)
    }
  }

  const toggleProductSelection = (product) => {
    setSelectedProducts((prev) => {
      const isSelected = prev.some((p) => p.id === product.id)
      if (isSelected) {
        return prev.filter((p) => p.id !== product.id)
      } else {
        return [...prev, product]
      }
    })
  }

  const addToCart = async () => {
    if (selectedProducts.length === 0) return

    setLoading(true)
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
      })

      const data = await response.json()

      if (data.error) {
        console.error("Cart error:", data.error)
        setError("Erreur lors de l'ajout au panier")
        return
      }

      if (data.success && data.cartUrl) {
        // Redirection vers le panier Shopify
        window.location.href = data.cartUrl
      } else {
        setError("Impossible d'accéder au panier")
      }
    } catch (error) {
      console.error("Error adding to cart:", error)
      setError("Erreur lors de l'ajout au panier")
    } finally {
      setLoading(false)
    }
  }

  const toggleProductDetails = (productId) => {
    setExpandedProduct(expandedProduct === productId ? null : productId)
  }

  const getFilteredProducts = () => {
    if (activeTab === "all") return products
    return products.filter((product) => product.category === activeTab)
  }

  const categories = [
    { id: "all", label: "Tous les produits" },
    { id: "cleanser", label: "Nettoyants" },
    { id: "moisturizer", label: "Hydratants" },
    { id: "serum", label: "Sérums" },
    { id: "sunscreen", label: "Protection solaire" },
  ]

  if (loading && !products.length) {
    return (
      <div className="flex flex-col items-center justify-center p-12 gap-3">
        <Loader className="animate-spin text-[#f8b9b5]" size={40} />
        <p className="text-gray-600 animate-pulse">Recherche des meilleurs produits pour votre peau...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center text-red-400 p-8 font-light bg-red-50 rounded-xl border border-red-100 max-w-md mx-auto">
        <div className="flex justify-center mb-3">
          <div className="bg-red-100 rounded-full p-3">
            <Info className="text-red-500" size={24} />
          </div>
        </div>
        {error}
      </div>
    )
  }

  if (!products.length) {
    return (
      <div className="text-center p-8 text-[#7da9d3] font-light bg-[#7da9d3]/5 rounded-xl border border-[#7da9d3]/20 max-w-md mx-auto">
        <div className="flex justify-center mb-3">
          <div className="bg-[#7da9d3]/20 rounded-full p-3">
            <Info className="text-[#7da9d3]" size={24} />
          </div>
        </div>
        Aucun produit trouvé pour votre type de peau.
      </div>
    )
  }

  const isSelected = (productId) => selectedProducts.some((p) => p.id === productId)

  return (
    <div className="mt-12 px-4 md:px-8">
      <div className="text-center mb-10">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-[#f8b9b5]/20 rounded-full p-2 mr-3">
            <Sparkles size={24} className="text-[#f8b9b5]" />
          </div>
          <h3 className="text-3xl font-bold text-gray-800">
            Produits <span className="text-[#7da9d3]">Recommandés</span>
          </h3>
        </div>
        <p className="mt-3 text-gray-600 max-w-2xl mx-auto font-light">
          Découvrez notre sélection personnalisée pour{" "}
          {skinType && <span className="text-[#7da9d3] font-medium">{skinType}</span>}
          {skinCondition && <span> avec {skinCondition}</span>}
        </p>
      </div>

      {/* Category Tabs */}
      <div className="mb-8 overflow-x-auto pb-2">
        <div className="flex space-x-2 min-w-max">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveTab(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === category.id
                  ? "bg-gradient-to-r from-[#f8b9b5] to-[#7da9d3] text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {getFilteredProducts().map((product) => (
          <div
            key={product.id}
            className={`group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl ${
              isSelected(product.id) ? "border-2 border-[#f8b9b5] shadow-md" : "border border-gray-100"
            }`}
            onMouseEnter={() => setHoveredProduct(product.id)}
            onMouseLeave={() => setHoveredProduct(null)}
          >
            <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
              <Image
                src={product.imageUrl || "/placeholder.svg?height=400&width=400"}
                alt={product.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {product.discount && (
                <span className="absolute top-3 left-3 rounded-full bg-[#f8b9b5] px-3 py-1 text-center text-xs font-medium text-white shadow-md">
                  {product.discount}% OFF
                </span>
              )}
              <button
                onClick={() => toggleProductSelection(product)}
                className={`absolute top-3 right-3 rounded-full p-2.5 transition-all duration-300 ${
                  isSelected(product.id)
                    ? "bg-[#f8b9b5] text-white shadow-md"
                    : "bg-white/80 text-gray-600 hover:bg-[#f8b9b5]/10"
                }`}
              >
                <Heart
                  size={20}
                  className={
                    isSelected(product.id) ? "fill-white" : hoveredProduct === product.id ? "fill-[#f8b9b5]/50" : ""
                  }
                />
              </button>

              {/* Category Badge */}
              <div className="absolute bottom-3 left-3">
                <span className="bg-white/90 text-[#7da9d3] text-xs font-medium px-2.5 py-1 rounded-full shadow-sm">
                  {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5 bg-white">
              {/* Rating */}
              <div className="flex items-center mb-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < Math.floor(product.rating) ? "fill-[#f8b9b5] text-[#f8b9b5]" : "text-gray-300"}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500 ml-1">
                  {product.rating} ({product.reviewCount})
                </span>
              </div>

              <h5 className="mb-2 text-lg font-medium text-gray-800 line-clamp-2">{product.title}</h5>

              {/* Benefits Tags */}
              <div className="flex flex-wrap gap-1.5 my-2">
                {product.benefits.map((benefit, index) => (
                  <span key={index} className="text-xs bg-[#7da9d3]/10 text-[#7da9d3] px-2 py-0.5 rounded-full">
                    {benefit}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-3">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-xl font-bold text-[#7da9d3]">{formatPrice(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleProductSelection(product)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors flex items-center gap-1 ${
                      isSelected(product.id)
                        ? "bg-[#f8b9b5]/10 text-[#f8b9b5]"
                        : "bg-gray-100 text-gray-700 hover:bg-[#f8b9b5]/10 hover:text-[#f8b9b5]"
                    }`}
                  >
                    {isSelected(product.id) ? (
                      <>
                        <Check size={14} /> Sélectionné
                      </>
                    ) : (
                      "Ajouter"
                    )}
                  </button>
                </div>
              </div>

              {/* Details Expander */}
              <button
                onClick={() => toggleProductDetails(product.id)}
                className="mt-3 text-xs text-[#7da9d3] hover:text-[#7da9d3]/80 flex items-center justify-center w-full pt-2 border-t border-gray-100"
              >
                {expandedProduct === product.id ? "Voir moins" : "Voir plus"}
                <ChevronRight
                  size={14}
                  className={`ml-1 transition-transform ${expandedProduct === product.id ? "rotate-90" : ""}`}
                />
              </button>

              {/* Expanded Details */}
              {expandedProduct === product.id && (
                <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg animate-fadeIn">
                  <p className="mb-2">
                    Ce produit est particulièrement recommandé pour les peaux {skinType?.toLowerCase() || "sensibles"}.
                  </p>
                  <p>Utilisation: Appliquer matin et/ou soir sur une peau propre et sèche.</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <button
          onClick={addToCart}
          disabled={selectedProducts.length === 0}
          className={`relative overflow-hidden rounded-full py-4 px-10 text-lg font-medium shadow-lg transition-all duration-300 ${
            selectedProducts.length === 0
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-[#f8b9b5] to-[#7da9d3] text-white hover:shadow-[#f8b9b5]/30 hover:shadow-xl"
          }`}
        >
          <span className="relative z-10 flex items-center justify-center gap-3">
            <ShoppingCart size={22} />
            Ajouter au panier
            {selectedProducts.length > 0 && ` (${selectedProducts.length})`}
          </span>
        </button>

        {selectedProducts.length > 0 && (
          <div className="mt-4 flex flex-col items-center">
            <p className="text-sm text-gray-600 font-light">
              Vous avez sélectionné {selectedProducts.length} produit{selectedProducts.length > 1 ? "s" : ""} pour votre
              routine
            </p>
            <div className="flex mt-2 space-x-1">
              {selectedProducts.slice(0, 5).map((product, index) => (
                <div
                  key={index}
                  className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-sm"
                >
                  <Image
                    src={product.imageUrl || "/placeholder.svg?height=32&width=32"}
                    alt={product.title}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
              {selectedProducts.length > 5 && (
                <div className="w-8 h-8 rounded-full bg-[#7da9d3] text-white flex items-center justify-center text-xs border-2 border-white shadow-sm">
                  +{selectedProducts.length - 5}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}

