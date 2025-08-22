"use client";

import { useState, useRef, ChangeEvent, useCallback, useEffect } from "react";
import Image from "next/image";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { ChefHat, Upload, Loader, AlertTriangle, Star, X, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateRecipesAction } from "./actions";
import useLocalStorage from "@/hooks/use-local-storage";
import { RecipeCard } from "@/components/recipe-card";
import { AuthModal } from "@/components/auth-modal";
import { Recipe, RecipeDetail } from "@/components/recipe-detail";
import { app } from "@/firebase"; // Assuming your firebase config is exported as 'app'

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useLocalStorage<Recipe[]>("favorites", []);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (files) {
      const newPreviews: string[] = [];
      for (const file of Array.from(files)) {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result as string);
          if (newPreviews.length === files.length) {
            setImagePreviews(prev => [...prev, ...newPreviews]);
            setRecipes(null);
            setError(null);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleUploadClick = () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const clearImages = () => {
    setImagePreviews([]);
    setRecipes(null);
    setError(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (imagePreviews.length === 0) return;

    setIsLoading(true);
    setError(null);
    setRecipes(null);

    const result = await generateRecipesAction(imagePreviews);
    
    if (result.error) {
      setError(result.error);
    } else {
      setRecipes(result.recipes);
    }
    setIsLoading(false);
  };

  const toggleFavorite = useCallback((recipe: Recipe) => {
    setFavorites(prev => 
      prev.some(r => r.title === recipe.title) 
        ? prev.filter(r => r.title !== recipe.title)
        : [...prev, recipe]
    );
  }, [setFavorites]);

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe(); // Cleanup the listener on unmount
  }, []);


  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 md:p-8" onDragEnter={handleDrag}>
      <header className="w-full max-w-4xl mb-8 text-center">
        <div className="flex justify-center items-center gap-4 mb-2">
          <ChefHat className="h-10 w-10 text-primary" />
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-foreground">Culinary Canvas</h1>
        </div>
        <p className="text-muted-foreground font-body">Transform your ingredients into delicious masterpieces.</p>
      </header>
      
      <main className="w-full max-w-4xl flex-grow">
        <Card className="w-full shadow-lg border-2 border-border/60">
          <CardContent className="p-6">
            <Tabs defaultValue="generator" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="generator">Recipe Generator</TabsTrigger>
                <TabsTrigger value="favorites">Favorites</TabsTrigger>
              </TabsList>
              
              <TabsContent value="generator">
                <div className="flex flex-col items-center gap-6">
                  {imagePreviews.length === 0 ? (
                    <div
                      className={`w-full h-64 border-2 border-dashed rounded-lg flex flex-col justify-center items-center text-center p-4 cursor-pointer transition-colors ${dragActive ? "border-primary bg-primary/10" : "border-muted-foreground/50 hover:bg-muted"}`}
                      onClick={handleUploadClick}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onKeyDown={(e) => e.key === 'Enter' && handleUploadClick()}
                      role="button"
                      tabIndex={0}
                      aria-label="Upload an image of your ingredients"
                    >
                      <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                      <h2 className="text-xl font-semibold text-foreground">Click to upload your ingredients</h2>
                      <p className="text-sm text-muted-foreground">or drag and drop images</p>
                    </div>
                  ) : (
                    <div className="w-full">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative aspect-square">
                            <Image
                              src={preview}
                              alt={`Ingredients preview ${index + 1}`}
                              layout="fill"
                              className="rounded-lg object-cover shadow-md"
                            />
                          </div>
                        ))}
                      </div>
                      <Button
                        variant="destructive"
                        onClick={clearImages}
                        aria-label="Clear all images"
                      >
                        <X className="mr-2 h-4 w-4" /> Clear Images
                      </Button>
                    </div>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    multiple
                  />

                  <Button 
                    onClick={handleSubmit} 
                    disabled={imagePreviews.length === 0 || isLoading} 
                    size="lg" 
                    className="w-full max-w-xs font-bold text-lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="mr-2 h-5 w-5 animate-spin" />
                        Generating...
                      </>
                    ) : 'Generate Recipes'}
                  </Button>
                  
                  {error && (
                    <Alert variant="destructive" className="w-full">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {recipes && recipes.length > 0 && (
                    <div className="w-full pt-6 border-t mt-4">
                      <h3 className="text-2xl font-headline font-semibold text-center mb-4">Generated Recipes</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recipes.map((recipe) => (
                          <RecipeCard 
                            key={recipe.title} 
                            recipe={recipe.title} 
                            isFavorite={favorites.some(r => r.title === recipe.title)} 
                            onToggleFavorite={() => toggleFavorite(recipe)}
                            onClick={() => setSelectedRecipe(recipe)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="favorites">
                <div className="w-full">
                  <h3 className="text-2xl font-headline font-semibold text-center mb-4">Your Favorite Recipes</h3>
                  {favorites.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {favorites.map((recipe) => (
                        <RecipeCard 
                          key={recipe.title} 
                          recipe={recipe.title} 
                          isFavorite={true} 
                          onToggleFavorite={() => toggleFavorite(recipe)}
                          onClick={() => setSelectedRecipe(recipe)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-10 border-2 border-dashed rounded-lg">
                      <UtensilsCrossed className="mx-auto h-12 w-12 mb-4" />
                      <p>You haven't saved any favorite recipes yet.</p>
                      <p>Star a recipe to see it here.</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} />

      <RecipeDetail
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
      />
    </div>
  );
}