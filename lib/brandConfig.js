import brandData from '@/config/brand.json';

export const getBrandConfig = () => {
  return brandData;
};

// Fonction utilitaire pour obtenir facilement une valeur spécifique
export const getBrandValue = (path) => {
  const keys = path.split('.');
  let value = brandData;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }

  return value;
};

// Obtenir les couleurs de marque pour les styles
export const getBrandColors = () => {
  return brandData.colors || { primary: "#f8b9b5", secondary: "#7da9d3", blackText: "#1f2937", white: "#ffffff" };
};
