import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBrandColors } from "@/lib/brandConfig";

const TermsAndConditions = ({ acceptTerms, rejectTerms }) => {
  const brandColors = getBrandColors();

  // Create a handler to ensure state is updated before closing
  const handleAccept = async () => {
    try {
      // First update the local storage
      localStorage.setItem('termsAccepted', 'true');
      // Then call the accept handler
      await acceptTerms();
    } catch (error) {
      console.error('Error accepting terms:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl shadow-lg relative flex flex-col h-[80vh]">
        {/* Close button */}
        <button
          onClick={rejectTerms}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 z-10"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="p-6 pb-0">
          <h3
            className="text-2xl font-bold mb-6 text-center"
            style={{ color: brandColors.primary }}
          >
            Conditions d'Utilisation et Politique de Confidentialité
          </h3>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6">
          <div className="prose prose-sm max-w-none text-gray-700">
            <p className="font-medium text-base mb-6 text-center">
              Veuillez lire attentivement ces conditions avant d'utiliser notre
              service.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              1. ACCEPTATION DES CONDITIONS
            </h4>
            <p className="mb-6">
              En utilisant notre service d'analyse de peau par intelligence
              artificielle, vous acceptez d'être lié par les présentes Conditions
              d'Utilisation. Si vous n'acceptez pas ces conditions, veuillez ne
              pas utiliser notre service.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              2. LIMITATION DE RESPONSABILITÉ
            </h4>
            <p className="mb-3">Notre service d'analyse de peau:</p>
            <ul className="mb-4 space-y-2 pl-6">
              <li>
                <strong>N'est pas un diagnostic médical</strong> et ne remplace en
                aucun cas la consultation d'un professionnel de santé qualifié.
              </li>
              <li>
                <strong>Peut comporter des erreurs ou des imprécisions</strong>{" "}
                dans l'analyse et les recommandations.
              </li>
              <li>
                <strong>Est fourni "tel quel"</strong> sans garantie d'aucune
                sorte, expresse ou implicite.
              </li>
            </ul>
            <p className="mb-6">
              Nous ne saurions être tenus responsables des décisions prises sur la
              base des résultats fournis par notre service.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              3. PROPRIÉTÉ INTELLECTUELLE
            </h4>
            <p className="mb-6">
              Tout le contenu généré par notre service, y compris les analyses et
              recommandations, est protégé par des droits de propriété
              intellectuelle et ne peut être reproduit sans notre autorisation
              expresse.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              4. COLLECTE ET UTILISATION DES DONNÉES
            </h4>
            <p className="mb-3">
              Lorsque vous téléchargez une image de votre visage ou de votre peau,
              vous acceptez que cette image soit:
            </p>
            <ul className="mb-6 space-y-2 pl-6">
              <li>
                Sauvegardée sur nos serveurs pour des fins d'analyse et
                d'amélioration de notre modèle d'intelligence artificielle.
              </li>
              <li>
                Analysée par notre système automatisé pour identifier les
                problèmes de peau potentiels.
              </li>
              <li>
                Utilisée de manière anonymisée pour améliorer la précision de nos
                algorithmes et former nos systèmes.
              </li>
              <li>
                Conservée pour une durée maximale de 12 mois, après quoi elle sera
                automatiquement supprimée de nos serveurs.
              </li>
            </ul>
            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              5. CONFIDENTIALITÉ ET SÉCURITÉ
            </h4>
            <p className="mb-6">
              Nous prenons la sécurité de vos données très au sérieux. Vos images
              sont stockées sur des serveurs sécurisés et ne sont accessibles qu'à
              notre personnel autorisé à des fins de maintenance et d'amélioration
              du service.
            </p>
            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              6. MODIFICATIONS DES CONDITIONS
            </h4>
            <p className="mb-3">
              Nous nous réservons le droit de modifier ces conditions à tout
              moment, sans préavis et à notre seule discrétion. Les modifications
              entrent en vigueur dès leur publication sur notre site et
              s'appliquent à toutes les activités effectuées après la date de
              publication.
            </p>
            <p className="mb-3">
              Il est de votre responsabilité de consulter régulièrement nos
              conditions d'utilisation pour prendre connaissance des
              modifications. Votre utilisation continue de notre service après la
              publication des modifications constitue votre acceptation de ces
              modifications.
            </p>
            <p className="mb-6">
              Dans certains cas, nous pouvons vous informer des modifications
              importantes par e-mail ou par une notification sur notre plateforme,
              mais nous ne sommes pas tenus de le faire. Si vous n'acceptez pas
              les nouvelles conditions, vous devez cesser d'utiliser notre
              service. Toute utilisation du service après la modification des
              conditions sera soumise aux conditions modifiées.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              7. UTILISATEURS MINEURS
            </h4>
            <p className="mb-3">
              Si vous avez moins de 18 ans, vous devez obtenir le consentement
              d'un parent ou tuteur légal avant d'utiliser notre service. Notre
              service n'est pas destiné aux personnes âgées de moins de 13 ans,
              conformément aux dispositions du Règlement Général sur la Protection
              des Données (RGPD) et autres législations applicables.
            </p>
            <p className="mb-3">
              Les parents et tuteurs légaux sont responsables de la supervision
              des activités des mineurs sur notre plateforme. Ils doivent
              s'assurer que les mineurs comprennent les implications de l'analyse
              de la peau et du partage de leurs images.
            </p>
            <p className="mb-6">
              Nous nous réservons le droit de demander une vérification de l'âge à
              tout moment et de suspendre ou résilier l'accès au service si nous
              avons des raisons de croire qu'un utilisateur n'a pas l'âge requis
              ou n'a pas obtenu le consentement parental nécessaire. Si vous êtes
              parent ou tuteur légal et découvrez qu'un mineur sous votre
              responsabilité utilise notre service sans votre consentement,
              veuillez nous contacter immédiatement.
            </p>

            <h4
              className="text-lg font-bold mt-8 mb-4 pb-2 border-b-2"
              style={{
                borderColor: `${brandColors.primary}40`,
                color: brandColors.secondary,
              }}
            >
              8. CONTACT
            </h4>
            <p className="mb-8">
              Pour toute question concernant ces conditions ou pour exercer vos
              droits relatifs à vos données, veuillez nous contacter à l'adresse
              glamflowskincare@gmail.com.
            </p>

            <div
              className="mt-10 mb-6 p-4 bg-gray-50 border-l-4 rounded-md text-center"
              style={{ borderColor: brandColors.primary }}
            >
              <p className="font-medium text-base">
                En cliquant sur "J'accepte", vous confirmez avoir lu, compris et
                accepté l'ensemble de ces conditions.
              </p>
            </div>
          </div>
        </div>

        {/* Fixed footer with buttons */}
        <div className="border-t border-gray-200 bg-white p-6 rounded-b-xl">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={rejectTerms}
              className="flex-1 py-3"
              variant="outline"
              type="button"
            >
              Je refuse
            </Button>
            <Button
              onClick={handleAccept}
              className="flex-1 py-3 text-base font-medium"
              style={{ backgroundColor: brandColors.primary }}
              type="button"
            >
              J'accepte
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
