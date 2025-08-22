"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Auth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { app } from '../firebase';
import { useToast } from "@/hooks/use-toast";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Add a type declaration for recaptchaVerifier to the global scope
declare global {
  interface Window {
    recaptchaVerifier: any; // Using 'any' for simplicity, can be more specific if needed
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    let recaptchaTimeout: NodeJS.Timeout;

    if (isOpen && typeof window !== 'undefined') {
      // Retrasar ligeramente la inicialización para asegurar que el DOM esté listo
      recaptchaTimeout = setTimeout(() => {
        try {
          const auth: Auth = require("firebase/auth").getAuth(app);
          // Initialize the recaptcha verifier
          window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { // Make sure 'recaptcha-container' exists in the DOM
            'size': 'invisible',
            'callback': (response: any) => {
              // reCAPTCHA solved, allow signInWithPhoneNumber.
              // This callback is not strictly needed for the invisible recaptcha
            },
            'expired-callback': () => {
              // Response expired. Ask user to solve reCAPTCHA again.
              setError("reCAPTCHA expired, please try again.");
            }
          });
        } catch (err) {
          console.error("Error initializing recaptcha:", err);
          // Manejar el error de inicialización si ocurre
        }
      }, 100); // Pequeño retraso de 100ms
    } else {
      // Clean up the recaptcha verifier when the modal is closed
      if (typeof window !== 'undefined' && window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        delete window.recaptchaVerifier;
      }
    }
  }, [isOpen]);

  const handleSendCode = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const auth: Auth = require("firebase/auth").getAuth(app);
      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(result);
      setShowVerificationInput(true);
      toast({
        title: "Código enviado",
        description: "Hemos enviado un código de verificación a tu número de teléfono.",
      });
    } catch (err: any) {
      console.error("Error sending verification code:", err);
      setError("Error al enviar el código: " + err.message);
      toast({
        title: "Error",
        description: "Hubo un error al enviar el código de verificación.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(verificationCode);
        // User is signed in
        toast({
          title: "Autenticación exitosa",
          description: "Has iniciado sesión correctamente.",
        });
        onClose(); // Close the modal on successful authentication
      }
    } catch (err: any) {
      console.error("Error verifying code:", err);
      setError("Error al verificar el código: " + err.message);
      toast({
        title: "Error de verificación",
        description: "El código de verificación no es válido.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Iniciar sesión</DialogTitle>
          <DialogDescription>
            Ingresa tu número de teléfono para recibir un código de verificación.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {!showVerificationInput ? (
            <div className="grid gap-2">
              <Label htmlFor="phone">Número de teléfono</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 555 123 4567"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={isLoading}
              />
            </div>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="code">Código de verificación</Label>
              <Input
                id="code"
                type="text"
                placeholder="123456"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                disabled={isLoading}
              />
            </div>
          )}
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div id="recaptcha-container"></div>
        </div>
        <DialogFooter>
          {!showVerificationInput ? (
            <Button onClick={handleSendCode} disabled={isLoading || !phoneNumber}>
              {isLoading ? "Enviando..." : "Enviar código"}
            </Button>
          ) : (
            <Button onClick={handleVerifyCode} disabled={isLoading || !verificationCode}>
              {isLoading ? "Verificando..." : "Verificar código"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};