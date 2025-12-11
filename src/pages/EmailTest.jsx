import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Send, CheckCircle, Loader2 } from "lucide-react";

export default function EmailTest() {
  const [email, setEmail] = useState("angeletouregnelinnaha@gmail.com");
  const [subject, setSubject] = useState("Test Email - MonEspritSain");
  const [message, setMessage] = useState("Test d'envoi d'email avec Resend depuis MonEspritSain !");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSendTest = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await base44.functions.invoke('sendTestEmail', {
        to: email,
        subject,
        message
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <Card className="border-none shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-t-xl">
            <CardTitle className="text-2xl flex items-center gap-3">
              <Mail className="w-8 h-8" />
              Test d'envoi d'email - Resend
            </CardTitle>
            <p className="text-blue-100 text-sm mt-2">
              Testez l'intégration Resend avec MonEspritSain
            </p>
          </CardHeader>

          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email destinataire
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sujet
              </label>
              <Input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Sujet de l'email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Contenu du message..."
                className="h-32"
              />
            </div>

            <Button
              onClick={handleSendTest}
              disabled={loading || !email}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Envoyer l'email de test
                </>
              )}
            </Button>

            {result && (
              <div
                className={`p-4 rounded-xl border-2 ${
                  result.success
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                {result.success ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-green-900">Email envoyé avec succès ! ✅</p>
                      <p className="text-sm text-green-700 mt-1">
                        Message ID: <code className="bg-green-100 px-2 py-0.5 rounded">{result.data.messageId}</code>
                      </p>
                      <p className="text-sm text-green-700 mt-2">
                        Vérifiez votre boîte de réception : <strong>{email}</strong>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-bold text-red-900">❌ Erreur lors de l'envoi</p>
                    <p className="text-sm text-red-700 mt-1">{result.error}</p>
                  </div>
                )}
              </div>
            )}

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="text-sm text-gray-700">
                <strong>ℹ️ Note:</strong> L'email sera envoyé depuis{" "}
                <code className="bg-blue-100 px-2 py-0.5 rounded">noreply@monespritsain.com</code>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}