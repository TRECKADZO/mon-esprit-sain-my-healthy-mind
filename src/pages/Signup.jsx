import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, ArrowRight, ArrowLeft, Loader2, Mail, Lock } from "lucide-react";
import { motion } from "framer-motion";

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.register({ email, password });
      setStep("otp");
    } catch (err) {
      setError("Erreur lors de l'inscription. Cet email est peut-être déjà utilisé.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await base44.auth.verifyOtp({ email, otpCode });
      await base44.auth.loginViaEmailPassword(email, password);
      navigate("/Dashboard");
    } catch (err) {
      setError("Code de vérification incorrect.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => base44.auth.redirectToLogin("/Dashboard");

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-violet-600/20 to-cyan-500/10 blur-[120px]" />
        <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-emerald-500/10 to-blue-600/10 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl">Mon Esprit Sain</span>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {step === "form" ? (
            <>
              <h1 className="text-2xl font-bold text-white mb-1">Créer votre compte</h1>
              <p className="text-white/50 text-sm mb-6">Rejoignez la plateforme de santé mentale</p>
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <Label className="text-white/70">Adresse email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 z-10" />
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/30"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-white/70">Mot de passe</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 z-10" />
                    <Input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/30"
                    />
                  </div>
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white h-12 rounded-xl font-semibold"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Créer mon compte <ArrowRight className="w-4 h-4 ml-2" /></>}
                </Button>
              </form>
              <button
                onClick={handleLogin}
                className="w-full text-center text-white/50 text-sm mt-4 hover:text-white/80 transition-colors"
              >
                Déjà inscrit ? Se connecter
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setStep("form")}
                className="flex items-center gap-1 text-white/50 text-sm mb-4 hover:text-white/80 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Retour
              </button>
              <h1 className="text-2xl font-bold text-white mb-1">Vérifiez votre email</h1>
              <p className="text-white/50 text-sm mb-6">
                Entrez le code à 6 chiffres envoyé à <span className="text-white/70 font-medium">{email}</span>
              </p>
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <Input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="text-center text-2xl tracking-[0.5em] bg-white/5 border-white/10 text-white placeholder:text-white/20 h-14"
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <Button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="w-full bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white h-12 rounded-xl font-semibold"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Vérifier & continuer <ArrowRight className="w-4 h-4 ml-2" /></>}
                </Button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}