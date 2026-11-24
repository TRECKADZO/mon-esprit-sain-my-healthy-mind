import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  MoreVertical, 
  Pin, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  Trash2, 
  Edit,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react";

const translations = {
  fr: {
    moderate: "Modérer",
    pin: "Épingler",
    unpin: "Désépingler",
    lock: "Verrouiller",
    unlock: "Déverrouiller",
    hide: "Masquer",
    show: "Afficher",
    delete: "Supprimer",
    edit: "Modifier",
    status: {
      published: "Publié",
      under_review: "En révision",
      hidden: "Masqué",
      deleted: "Supprimé"
    }
  },
  en: {
    moderate: "Moderate",
    pin: "Pin",
    unpin: "Unpin",
    lock: "Lock",
    unlock: "Unlock",
    hide: "Hide",
    show: "Show",
    delete: "Delete",
    edit: "Edit",
    status: {
      published: "Published",
      under_review: "Under Review",
      hidden: "Hidden",
      deleted: "Deleted"
    }
  }
};

export default function ModerationTools({ 
  post, 
  onPin, 
  onLock, 
  onHide, 
  onDelete,
  onChangeStatus,
  language,
  userRole 
}) {
  const t = translations[language];

  if (userRole !== "admin") {
    return null;
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "published":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "under_review":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "hidden":
        return <EyeOff className="w-4 h-4 text-gray-500" />;
      case "deleted":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="flex items-center gap-1">
        {getStatusIcon(post.status)}
        {t.status[post.status]}
      </Badge>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Plus d'options" className="h-8 w-8">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={onPin}>
            {post.is_pinned ? (
              <>
                <Pin className="w-4 h-4 mr-2 fill-current" />
                {t.unpin}
              </>
            ) : (
              <>
                <Pin className="w-4 h-4 mr-2" />
                {t.pin}
              </>
            )}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={onLock}>
            {post.is_locked ? (
              <>
                <Unlock className="w-4 h-4 mr-2" />
                {t.unlock}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 mr-2" />
                {t.lock}
              </>
            )}
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={() => onChangeStatus("published")}>
            <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
            {t.status.published}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => onChangeStatus("under_review")}>
            <AlertTriangle className="w-4 h-4 mr-2 text-yellow-500" />
            {t.status.under_review}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => onChangeStatus("hidden")}>
            <EyeOff className="w-4 h-4 mr-2 text-gray-500" />
            {t.status.hidden}
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={onDelete} className="text-red-600">
            <Trash2 className="w-4 h-4 mr-2" />
            {t.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}