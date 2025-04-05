"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ShoppingCart, Loader, Heart } from "lucide-react"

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

      setProducts(data.products || [])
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
    if (selectedProducts.length === 0) return;

    setLoading(true);
    try {
      const response = await fetch("/api/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          products: selectedProducts.map(product => ({
            id: product.id,
            quantity: 1
          }))
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error("Cart error:", data.error);
        setError("Erreur lors de l'ajout au panier");
        return;
      }

      if (data.success && data.cartUrl) {
        // Redirection vers le panier Shopify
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
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader className="animate-spin text-pink-400" size={40} />
      </div>
    )
  }

  if (error) {
    return <div className="text-center text-red-400 p-8 font-light">{error}</div>
  }

  if (!products.length) {
    return <div className="text-center p-8 text-pink-700 font-light">Aucun produit trouvé pour votre type de peau.</div>
  }

  const isSelected = (productId) => selectedProducts.some((p) => p.id === productId)

  return (
    <div className="mt-12 px-4 md:px-8">
      <div className="text-center mb-10">
        <h3 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
          Produits Recommandés pour Votre Type de Peau
        </h3>
        <p className="mt-3 text-gray-600 max-w-2xl mx-auto font-light">
          Découvrez notre sélection personnalisée pour sublimer votre peau et révéler votre beauté naturelle
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {products.map((product) => (
          <div
            key={product.id}
            className={`group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl ${
              isSelected(product.id) ? "border-2 border-pink-300 shadow-md" : "border border-gray-100"
            }`}
            onMouseEnter={() => setHoveredProduct(product.id)}
            onMouseLeave={() => setHoveredProduct(null)}
          >
            <div className="relative aspect-[3/4] md:aspect-[4/3] lg:aspect-[3/2] w-full overflow-hidden bg-gray-50">
              <Image
                src={product.imageUrl || "/placeholder.svg"}
                alt={product.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {product.discount && (
                <span className="absolute top-3 left-3 rounded-full bg-pink-500 px-3 py-1 text-center text-xs font-medium text-white shadow-md">
                  {product.discount}% OFF
                </span>
              )}
              <button
                onClick={() => toggleProductSelection(product)}
                className={`absolute top-3 right-3 rounded-full p-2 transition-all duration-300 ${
                  isSelected(product.id) ? "bg-pink-500 text-white" : "bg-white/80 text-gray-600 hover:bg-pink-100"
                }`}
              >
                <Heart
                  size={20}
                  className={
                    isSelected(product.id) ? "fill-white" : hoveredProduct === product.id ? "fill-pink-200" : ""
                  }
                />
              </button>
            </div>

            <div className="flex flex-1 flex-col p-6 bg-white">
              <h5 className="mb-2 text-xl font-medium text-gray-800">{product.title}</h5>

              <div className="mt-auto pt-4">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-2xl font-bold text-pink-600">{formatPrice(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleProductSelection(product)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected(product.id)
                        ? "bg-pink-100 text-pink-700"
                        : "bg-gray-100 text-gray-700 hover:bg-pink-50 hover:text-pink-600"
                    }`}
                  >
                    {isSelected(product.id) ? "Sélectionné" : "Ajouter"}
                  </button>
                </div>
              </div>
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
              : "bg-gradient-to-r from-pink-400 to-purple-400 text-white hover:shadow-pink-200/50 hover:shadow-xl"
          }`}
        >
          <span className="relative z-10 flex items-center justify-center gap-3">
            <ShoppingCart size={22} />
            Ajouter au panier
            {selectedProducts.length > 0 && ` (${selectedProducts.length})`}
          </span>
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-pink-500 to-purple-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></span>
        </button>

        {selectedProducts.length > 0 && (
          <p className="mt-3 text-sm text-gray-600 font-light">
            Vous avez sélectionné {selectedProducts.length} produit{selectedProducts.length > 1 ? "s" : ""} pour votre
            routine
          </p>
        )}
      </div>
    </div>
  )
}

