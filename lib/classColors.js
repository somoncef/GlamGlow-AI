export const firstModelColors = {
  'Acné': 'rgba(70, 130, 180, 0.7)',      // Steel Blue
  'Points noirs': 'rgba(0, 0, 0, 0.7)',    // Black
  'Cernes': 'rgba(75, 0, 130, 0.7)',       // Indigo
  'Tache brune': 'rgba(139, 69, 19, 0.7)', // Brown
  'Poches sous les yeux': 'rgba(128, 0, 128, 0.7)', // Purple
  'Rougeurs': 'rgba(255, 192, 203, 0.7)',  // Pink
  'Points blancs': 'rgba(245, 245, 245, 0.7)', // White Smoke
  'Rides': 'rgba(255, 0, 0, 0.7)',         // Red
};

// Second model colors
export const secondModelClassColors = {
  // Classes that exist in first model - keep same colors
  'Acné': firstModelColors['Acné'],
  'Point noir': firstModelColors['Points noirs'],
  'Cernes': firstModelColors['Cernes'],
  'Poches sous les yeux': firstModelColors['Poches sous les yeux'],
  'Rougeurs': firstModelColors['Rougeurs'],
  'Point blanc': firstModelColors['Points blancs'],
  'Rides': firstModelColors['Rides'],

  // New classes with unique colors
  'Cicatrice d\'acné': 'rgba(160, 82, 45, 0.7)',   // Sienna brown
  'Taches brunes': 'rgba(205, 133, 63, 0.7)',       // Peru brown
  'Pores dilatés': 'rgba(169, 169, 169, 0.7)',      // Dark gray
  'Tache de rousseur': 'rgba(210, 105, 30, 0.7)',   // Chocolate
  'Mélasma': 'rgba(184, 134, 11, 0.7)',            // Dark goldenrod
  'Nodules': 'rgba(178, 34, 34, 0.7)',             // Firebrick red
  'Papules': 'rgba(220, 20, 60, 0.7)',             // Crimson
  'Pustules': 'rgba(139, 0, 0, 0.7)',              // Dark red
  'Taches solaires': 'rgba(244, 164, 96, 0.7)',    // Sandy brown
  'Lésions vasculaires': 'rgba(165, 42, 42, 0.7)'  // Brown red
};

// Add opacity variant helper
export const getColorWithOpacity = (className, opacity = 1) => {
  const hexColor = secondModelClassColors[className];
  if (!hexColor) return null;

  // Convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};
