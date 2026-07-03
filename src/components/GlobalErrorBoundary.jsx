import React from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Global error boundary — wraps the entire app.
 * Prevents a total white screen when any component throws during render.
 * In dev mode, surfaces the actual error so the root cause is visible.
 */
export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("[GlobalErrorBoundary] Render crash:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isDev = import.meta.env.DEV;
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="max-w-lg w-full bg-white rounded-xl shadow-xl p-8 space-y-5">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-red-600" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">
                Une erreur est survenue
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                L'application n'a pas pu se charger. Actualisez la page.
              </p>
            </div>

            {isDev && this.state.error && (
              <div className="space-y-2">
                <pre className="text-xs text-left bg-red-50 p-3 rounded-lg overflow-auto max-h-40 text-red-700 border border-red-100 whitespace-pre-wrap break-all">
                  {this.state.error.message}
                </pre>
                {this.state.error.stack && (
                  <pre className="text-[10px] text-left bg-gray-50 p-2 rounded-lg overflow-auto max-h-32 text-gray-600 border border-gray-100 whitespace-pre-wrap">
                    {this.state.error.stack.split("\n").slice(0, 8).join("\n")}
                  </pre>
                )}
                {this.state.errorInfo?.componentStack && (
                  <pre className="text-[10px] text-left bg-blue-50 p-2 rounded-lg overflow-auto max-h-24 text-blue-700 border border-blue-100 whitespace-pre-wrap">
                    {this.state.errorInfo.componentStack.split("\n").slice(0, 6).join("\n")}
                  </pre>
                )}
              </div>
            )}

            <Button onClick={this.handleReload} className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualiser la page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}