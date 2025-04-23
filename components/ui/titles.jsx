import { getBrandColors } from "@/lib/brandConfig";

export function MainTitle({ children, className = "" }) {
  const brandColors = getBrandColors();
  
  return (
    <h2 
      className={`text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${brandColors.primary}, ${brandColors.secondary})`
      }}
    >
      {children}
    </h2>
  );
}

export function SubTitle({ children, className = "" }) {
  const brandColors = getBrandColors();
  
  return (
    <h3 
      className={`text-lg sm:text-xl font-semibold ${className}`}
      style={{
        color: brandColors.blackText,
      }}
    >
      {children}
    </h3>
  );
}