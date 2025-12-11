import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, Check, Loader2 } from "lucide-react";

export default function TestInvitation() {
  const [email, setEmail] = useState("angeletouregnelinnaha@gmail.com");
  const [name, setName] = useState("Angèle");
  const [message, setMessage] = useState("Je serais ravi de vous accompagner dans votre parcours de bien-être mental sur MonEspritSain.");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSend = async () => {
    setLoading(true);
    setResult(null);

    try {
      const code = Math.random().toString(36).substring(2, 15);
      
      const response = await base44.functions.invoke('sendPatientInvitation', {
        patientEmail: email,
        patientName: name,
        message: message,
        invitationCode: code,
        language: 'fr'
      });

      setResult({
        success: true,
        data: response.data
      });
    } catch (error) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Send className="w-6 h-6 text-blue-500" />
              Test d'invitation patient
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Nom</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="h-24"
              />
            </div>

            <Button
              onClick={handleSend}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer l'invitation
                </>
              )}
            </Button>

            {result && (
              <div className={`p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                {result.success ? (
                  <div className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-bold text-green-900">Email envoyé avec succès !</p>
                      <p className="text-sm text-gray-600 mt-1">Message ID: {result.data?.messageId}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-bold text-red-900">Erreur d'envoi</p>
                    <p className="text-sm text-red-600 mt-1">{result.error}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}