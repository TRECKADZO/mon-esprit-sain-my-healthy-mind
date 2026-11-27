import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CbtIntro from "@/components/cbt/CbtIntro";
import DistortionLibrary from "@/components/cbt/DistortionLibrary";
import ThoughtMagnifier from "@/components/cbt/ThoughtMagnifier";
import { CBT_PRINCIPLES } from "@/lib/cbtContent";
import { Brain, Loader2, LifeBuoy } from "lucide-react";

export default function ComprendrePensees() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-24 pt-4">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 p-5 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <Brain className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-tight">Comprendre mes pensées</h1>
              <p className="text-sm text-white/85">Des outils inspirés de la TCC, à votre rythme</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/90">
            Des exercices courts pour repérer une pensée difficile, la regarder autrement et
            alléger ce que vous ressentez.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
          </div>
        ) : (
          <Tabs defaultValue="exercice" className="space-y-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="exercice">L'exercice</TabsTrigger>
              <TabsTrigger value="pieges">Les pièges</TabsTrigger>
              <TabsTrigger value="principes">Les principes</TabsTrigger>
            </TabsList>

            <TabsContent value="exercice" className="space-y-3">
              <ThoughtMagnifier user={user} />
              <CbtIntro />
            </TabsContent>

            <TabsContent value="pieges">
              <DistortionLibrary />
            </TabsContent>

            <TabsContent value="principes" className="space-y-2">
              {CBT_PRINCIPLES.map((p) => (
                <div key={p.title} className="rounded-xl border border-gray-200 bg-white p-3">
                  <p className="text-sm font-semibold text-gray-900">{p.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{p.text}</p>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-xs leading-relaxed text-gray-500">
            Ces outils accompagnent votre quotidien. Ils ne remplacent pas l'avis d'un
            professionnel de santé.
          </p>
          <Link
            to={createPageUrl("Emergency")}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            Besoin d'aide tout de suite ?
          </Link>
        </div>
      </div>
    </div>
  );
}