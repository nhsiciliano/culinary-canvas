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
import { app } from "@/firebase"; // Assuming your firebase config is exported as 'app'

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useLocalStorage<string[]>("favorites", []);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!user) {
      setShowAuthModal(true);
      // Optionally clear the selected file if authentication is required first
      if(fileInputRef.current) {
        fileInputRef.current.value = "/"
      }
      return;
    }

    
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setRecipes(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setRecipes(null);
    setError(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!imagePreview) return;

    setIsLoading(true);
    setError(null);
    setRecipes(null);

    const result = await generateRecipesAction(imagePreview);
    
    if (result.error) {
      setError(result.error);
    } else {
      setRecipes(result.recipes);
    }
    setIsLoading(false);
  };

  const toggleFavorite = useCallback((recipe: string) => {
    setFavorites(prev => 
      prev.includes(recipe) 
        ? prev.filter(r => r !== recipe)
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
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 md:p-8">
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
                  {!imagePreview ? (
                    <div
                      className="w-full h-64 border-2 border-dashed border-muted-foreground/50 rounded-lg flex flex-col justify-center items-center text-center p-4 cursor-pointer hover:bg-muted transition-colors"
                      onClick={handleUploadClick}
                      onKeyDown={(e) => e.key === 'Enter' && handleUploadClick()}
                      role="button"
                      tabIndex={0}
                      aria-label="Upload an image of your ingredients"
                    >
                      <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                      <h2 className="text-xl font-semibold text-foreground">Click to upload your ingredients</h2>
                      <p className="text-sm text-muted-foreground">or drag and drop an image</p>
                    </div>
                  ) : (
                    <div className="relative w-full max-w-md">
                      <Image
                        src={imagePreview}
                        alt="Ingredients preview"
                        width={500}
                        height={300}
                        className="rounded-lg object-cover w-full h-auto shadow-md"
                        data-ai-hint="ingredients photo"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 rounded-full h-8 w-8"
                        onClick={clearImage}
                        aria-label="Clear image"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                  />

                  <Button 
                    onClick={handleSubmit} 
                    disabled={!imagePreview || isLoading} 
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
                        {recipes.map((recipe, index) => (
                          <RecipeCard 
                            key={index} 
                            recipe={recipe} 
                            isFavorite={favorites.includes(recipe)} 
                            onToggleFavorite={() => toggleFavorite(recipe)}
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
                      {favorites.map((recipe, index) => (
                        <RecipeCard 
                          key={index} 
                          recipe={recipe} 
                          isFavorite={true} 
                          onToggleFavorite={() => toggleFavorite(recipe)}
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
    </div>
  );
}
