import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

/**
 * Robust error boundary for admin pages.
 * Catches ANY render crash and shows a retry UI instead of a white screen.
 * This prevents the "page appears then disappears" symptom caused by
 * unhandled errors during async data resolution / re-render.
 */
export default class AdminErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("[AdminErrorBoundary] Render crash caught:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const language = this.props.language;
      const isFr = language !== "en";
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <Card className="max-w-md w-full border-none shadow-xl">
            <CardContent className="p-8 text-center space-y-5">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isFr ? "Chargement interrompu" : "Loading interrupted"}
                </h2>
                <p className="text-sm text-gray-500 mt-2">
                  {isFr
                    ? "La page n'a pas pu se charger complètement. Vos permissions sont peut-être en cours de synchronisation."
                    : "The page could not load completely. Your permissions may still be syncing."}
                </p>
              </div>
              {import.meta.env.DEV && this.state.error && (
                <pre className="text-xs text-left bg-red-50 p-3 rounded-lg overflow-auto max-h-32 text-red-600 border border-red-100">
                  {this.state.error.message}
                  {this.state.error.stack?.split("\n").slice(1, 3).join("\n")}
                </pre>
              )}
              <div className="space-y-2">
                <Button onClick={this.handleRetry} className="w-full">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {isFr ? "Réessayer" : "Retry"}
                </Button>
                <Link to={createPageUrl("Dashboard")} className="block">
                  <Button variant="outline" className="w-full">
                    <Home className="w-4 h-4 mr-2" />
                    {isFr ? "Retour au tableau" : "Back to dashboard"}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}