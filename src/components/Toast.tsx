import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error" | "info" | "warning";
}

export const Toast: React.FC<ToastProps> = ({ message, type }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-secondary" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-danger" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case "info":
        return <Info className="w-5 h-5 text-info" />;
      default:
        return <Info className="w-5 h-5 text-info" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case "success":
        return "bg-secondary/10 border-secondary/20";
      case "error":
        return "bg-danger/10 border-danger/20";
      case "warning":
        return "bg-warning/10 border-warning/20";
      case "info":
        return "bg-info/10 border-info/20";
      default:
        return "bg-info/10 border-info/20";
    }
  };

  const getTextColor = () => {
    switch (type) {
      case "success":
        return "text-secondary";
      case "error":
        return "text-danger";
      case "warning":
        return "text-warning";
      case "info":
        return "text-info";
      default:
        return "text-info";
    }
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 animate-slide-in`}>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border ${getBgColor()} ${getTextColor()}`}>
        {getIcon()}
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
};