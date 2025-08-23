"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Auth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { app } from '../firebase';
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { countryCodes } from "@/lib/country-codes";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState(countryCodes[0].code);
  const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]);
  const [verificationCode, setVerificationCode] = useState("");
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    let recaptchaTimeout: NodeJS.Timeout;

    if (isOpen && typeof window !== 'undefined') {
      recaptchaTimeout = setTimeout(() => {
        try {
          const auth: Auth = require("firebase/auth").getAuth(app);
          window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
            'callback': (response: any) => {},
            'expired-callback': () => {
              setError("reCAPTCHA expired, please try again.");
            }
          });
        } catch (err) {
          console.error("Error initializing recaptcha:", err);
        }
      }, 100);
    } else {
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
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;
      const result = await signInWithPhoneNumber(auth, fullPhoneNumber, window.recaptchaVerifier);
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
        toast({
          title: "Autenticación exitosa",
          description: "Has iniciado sesión correctamente.",
        });
        onClose();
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

  const handleCountryChange = (value: string) => {
    const country = countryCodes.find((c) => c.name === value);
    if (country) {
      setSelectedCountry(country);
      setCountryCode(country.code);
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
              <div className="flex gap-2">
                <Select value={selectedCountry.name} onValueChange={handleCountryChange}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Select code" />
                  </SelectTrigger>
                  <SelectContent>
                    {countryCodes.map((country) => (
                      <SelectItem key={country.name} value={country.name}>
                        {country.flag} {country.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="555 123 4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={isLoading}
                />
              </div>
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