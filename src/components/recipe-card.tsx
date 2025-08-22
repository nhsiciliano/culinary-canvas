"use client";

import { Star, Utensils } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RecipeCardProps {
  recipe: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClick: () => void;
}

export function RecipeCard({ recipe, isFavorite, onToggleFavorite, onClick }: RecipeCardProps) {
  return (
    <Card 
      className="flex flex-col h-full overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer"
      onClick={onClick}
    >
      <CardHeader className="flex-row items-start gap-4 pb-4">
        <div className="bg-primary/20 p-2 rounded-full">
            <Utensils className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="font-headline text-xl leading-tight flex-1">{recipe}</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
          className="rounded-full text-muted-foreground hover:text-amber-500"
          aria-label={isFavorite ? `Remove ${recipe} from favorites` : `Add ${recipe} to favorites`}
        >
          <Star className={cn("h-6 w-6 transition-all", isFavorite ? "fill-amber-400 text-amber-500" : "fill-transparent")} />
        </Button>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">Click to see the full recipe.</p>
      </CardContent>
    </Card>
  );
}
