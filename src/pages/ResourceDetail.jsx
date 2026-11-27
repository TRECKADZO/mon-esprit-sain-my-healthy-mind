import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { openExternalUrl } from "@/lib/safeUrl";
import { BookOpen, Loader2, Play, ExternalLink, ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ResourceContent from "@/components/resources/ResourceContent";
import ResourceHero from "@/components/resources/ResourceHero";
import ResourceFacts from "@/components/resources/ResourceFacts";
import ResourcePullQuote from "@/components/resources/ResourcePullQuote";
import ResourceSourcesFigure from "@/components/resources/ResourceSourcesFigure";
import ResourceActions from "@/components/resources/ResourceActions";
import ResourceTagList from "@/components/resources/ResourceTagList";
import RelatedResourcesGrid from "@/components/resources/RelatedResourcesGrid";

const HERO_FALLBACK =
  "https://media.base44.com/images/public/69111aa5f800dc723a275a26/399d3a8b8ba35f78a7ece38207bc02c2_generated_49505043.jpg";
const FIGURE_IMAGE =
  "https://media.base44.com/images/public/69111aa5f800dc723a275a26/bde380c85fe6d9ab235d2031f930caa4_generated_154b3c7e.jpg";
const RELATED_IMAGES = [
  "https://media.base44.com/images/public/69111aa5f800dc723a275a26/fba22ea73ddbdb6ef727bc8dfca96a29_generated_f8db3fe9.jpg",
  "https://media.base44.com/images/public/69111aa5f800dc723a275a26/86445837a868209c0d30b499dc772119_generated_9146ac61.jpg",
  "https://media.base44.com/images/public/69111aa5f800dc723a275a26/751fe605e2ec2c482362380c7d6c22fc_generated_6aabb373.jpg"
];

const editorialKeyframes = `
@keyframes ed-zoom { from { transform: scale(1.14); } to { transform: scale(1); } }
@keyframes ed-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes ed-pop { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: none; } }
`;

const translations = {
  fr: {
    backToResources: "Retour",
    readFullArticle: "Lire l'article",
    watchVideo: "Regarder",
    listenAudio: "Écouter",
    share: "Partager",
    minutes: "min",
    keywords: "Mots-clés",
    relatedResources: "Ressources similaires",
    scientificSources: "Sources scientifiques",
    readingFacts: "Repères de lecture",
    effectiveness: "Note d'efficacité",
    endorsed: "Cautionné par",
    resourceNotFound: "Ressource non trouvée",
    difficulties: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé"
    },
    categories: {
      stress_management: "Gestion du stress",
      anxiety_relief: "Soulagement anxiété",
      depression_support: "Soutien dépression",
      mindfulness: "Pleine conscience",
      breathing_exercises: "Exercices respiration",
      sleep_improvement: "Amélioration sommeil",
      self_care: "Soin de soi",
      crisis_support: "Soutien de crise",
      trauma_healing: "Guérison du trauma",
      emotional_regulation: "Régulation émotionnelle",
      cognitive_therapy: "Thérapie cognitive",
      relationships: "Relations"
    },
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      exercise: "Exercice",
      meditation: "Méditation",
      guide: "Guide",
      infographic: "Infographie"
    }
  },
  en: {
    backToResources: "Back",
    readFullArticle: "Read article",
    watchVideo: "Watch",
    listenAudio: "Listen",
    share: "Share",
    minutes: "min",
    keywords: "Keywords",
    relatedResources: "Related resources",
    scientificSources: "Scientific sources",
    readingFacts: "Key facts",
    effectiveness: "Effectiveness rating",
    endorsed: "Endorsed by",
    resourceNotFound: "Resource not found",
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    },
    categories: {
      stress_management: "Stress management",
      anxiety_relief: "Anxiety relief",
      depression_support: "Depression support",
      mindfulness: "Mindfulness",
      breathing_exercises: "Breathing exercises",
      sleep_improvement: "Sleep improvement",
      self_care: "Self-care",
      crisis_support: "Crisis support",
      trauma_healing: "Trauma healing",
      emotional_regulation: "Emotional regulation",
      cognitive_therapy: "Cognitive therapy",
      relationships: "Relationships"
    },
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      exercise: "Exercise",
      meditation: "Meditation",
      guide: "Guide",
      infographic: "Infographic"
    }
  }
};

const joinList = (values, language) => {
  if (values.length <= 1) return values.join("");
  const last = values[values.length - 1];
  return `${values.slice(0, -1).join(", ")} ${language === "fr" ? "et" : "and"} ${last}`;
};

export default function ResourceDetail() {
  const [language, setLanguage] = useState("fr");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const resourceId = searchParams.get("id");

  const { data: settings } = useQuery({
    queryKey: ["userSettings"],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: []
  });

  // La ressource est chargée directement par son identifiant : plus de dépendance
  // à la liste complète (vide ou pas encore chargée au premier affichage).
  const { data: resource, isLoading: isLoadingResource, isError: isResourceError } = useQuery({
    queryKey: ["resource", resourceId],
    queryFn: () => base44.entities.Resource.get(resourceId),
    enabled: Boolean(resourceId),
    retry: false
  });

  const { data: resources = [] } = useQuery({
    queryKey: ["resources"],
    queryFn: () => base44.entities.Resource.list()
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  if (!resourceId || isLoadingResource) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#fbf7f2]">
        <Loader2 className="w-8 h-8 animate-spin text-[#b4553a]" />
      </div>
    );
  }

  if (isResourceError || !resource) {
    return (
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-[#fbf7f2] p-4 md:p-8 flex items-center justify-center">
        <div className="bg-white border border-[#e8ddcd] shadow-[0_18px_40px_rgba(43,39,36,.12)] max-w-md w-full p-8 md:p-12 text-center">
          <BookOpen className="w-12 h-12 md:w-16 md:h-16 text-[#e8ddcd] mx-auto mb-4" />
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#2b2724] mb-2">
            {t.resourceNotFound}
          </h2>
          <button
            type="button"
            onClick={() => navigate("/Resources")}
            className="mt-4 inline-flex items-center gap-2 bg-[#b4553a] text-[#fbf7f2] border-0 rounded-[2px] px-6 py-3 text-[14px] font-bold tracking-[.1em] uppercase cursor-pointer transition-colors duration-200 hover:bg-[#9a432b]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
            {t.backToResources}
          </button>
        </div>
      </div>
    );
  }

  const title = language === "fr" ? resource.title_fr : resource.title_en;
  const description = language === "fr" ? resource.description_fr : resource.description_en;
  const content = language === "fr" ? resource.content_fr : resource.content_en;

  const relatedResources = resources
    .filter(
      (r) =>
        r.id !== resource.id &&
        (r.category === resource.category ||
          r.tags?.some((tag) => resource.tags?.includes(tag)))
    )
    .slice(0, 3);

  const badges = [
    { label: t.types[resource.type], filled: true },
    resource.category && { label: t.categories[resource.category] },
    resource.difficulty && { label: t.difficulties[resource.difficulty] },
    resource.duration_minutes && { label: `${resource.duration_minutes} ${t.minutes}` }
  ].filter(Boolean);

  const facts = [
    resource.duration_minutes && { value: String(resource.duration_minutes), label: t.minutes },
    resource.difficulty && { value: t.difficulties[resource.difficulty] },
    resource.effectiveness_rating && { value: `${resource.effectiveness_rating}/5` }
  ].filter(Boolean);

  const endorsers = resource.endorsed_by || [];
  const pullQuote = endorsers.length
    ? `${t.endorsed} ${joinList(endorsers, language)}.`
    : null;

  const sources = (resource.scientific_references || [])
    .filter((ref) => ref?.title)
    .map((ref) => ({ label: ref.title, value: ref.year ? String(ref.year) : "" }));

  const figureRows = sources.length > 0 ? sources : facts.slice(0, 2);

  const actionLabel = () => {
    if (!resource.media_url) return null;
    switch (resource.type) {
      case "video":
        return t.watchVideo;
      case "audio":
      case "meditation":
        return t.listenAudio;
      case "exercise":
        return t.watchVideo;
      default:
        return t.readFullArticle;
    }
  };

  const label = actionLabel();
  const action =
    label && resource.media_url
      ? {
          label,
          icon: label === t.readFullArticle ? ExternalLink : Play,
          onClick: () => openExternalUrl(resource.media_url)
        }
      : null;

  const relatedItems = relatedResources.map((item, index) => ({
    id: item.id,
    title: language === "fr" ? item.title_fr : item.title_en,
    typeLabel: t.types[item.type] || item.type,
    image: item.thumbnail_url || RELATED_IMAGES[index % RELATED_IMAGES.length]
  }));

  return (
    <div
      className="w-full max-w-full overflow-x-hidden min-h-screen bg-[#fbf7f2] text-[#2b2724] border border-[#e8ddcd]"
      style={{ fontFamily: '"Helvetica Neue",Avenir,"Segoe UI",system-ui,sans-serif' }}
    >
      <style>{editorialKeyframes}</style>

      <ResourceHero
        image={resource.thumbnail_url || HERO_FALLBACK}
        title={title}
        badges={badges}
        backLabel={t.backToResources}
        onBack={() => navigate("/Resources")}
      />

      <ResourceFacts cells={facts} />

      <div className="w-full md:w-[760px] mx-auto px-5 md:px-0 pt-14 md:pt-[84px] pb-5">
        {description && (
          <p className="font-serif text-[20px] md:text-[27px] leading-[1.5] text-[#2b2724] m-0 mb-10 md:mb-14 pb-8 md:pb-10 border-b-2 border-[#e8ddcd]">
            {description}
          </p>
        )}

        <ResourceContent content={content} title={title} variant="editorial" />

        <ResourcePullQuote>{pullQuote}</ResourcePullQuote>

        <ResourceSourcesFigure
          image={FIGURE_IMAGE}
          title={sources.length > 0 ? t.scientificSources : t.readingFacts}
          rows={figureRows}
        />

        {resource.effectiveness_rating && (
          <div className="mt-14 flex items-center gap-7 py-[30px] border-y-2 border-[#2b2724]">
            <div className="font-serif text-[36px] md:text-[44px] text-[#b4553a] leading-none font-bold">
              {resource.effectiveness_rating}/5
            </div>
            <p className="m-0 text-[15px] md:text-[17px] leading-[1.6]">
              {t.effectiveness}
            </p>
          </div>
        )}

        <ResourceActions
          action={action}
          shareLabel={t.share}
          onShare={() => {
            if (navigator.share) {
              navigator.share({
                title: title,
                text: description,
                url: window.location.href
              });
            }
          }}
        />

        <ResourceTagList tags={resource.tags || []} title={t.keywords} />
      </div>

      <RelatedResourcesGrid
        title={t.relatedResources}
        items={relatedItems}
        onOpen={(id) => navigate(`/ResourceDetail?id=${id}`)}
      />

    </div>
  );
}