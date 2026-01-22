import { useState, useCallback, useEffect } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { BiometricAuthResult, getBiometricTypeName } from "../lib/biometric";

interface UseBiometricAuthOptions {
  promptMessage?: string;
  cancelLabel?: string;
  fallbackLabel?: string;
  disableDeviceFallback?: boolean;
}

interface UseBiometricAuthReturn {
  isAvailable: boolean;
  biometricType: string;
  isAuthenticating: boolean;
  authenticate: () => Promise<BiometricAuthResult>;
  checkAvailability: () => Promise<void>;
}

export function useBiometricAuth(
  options: UseBiometricAuthOptions = {},
): UseBiometricAuthReturn {
  const {
    promptMessage = "Authenticate to continue",
    cancelLabel = "Cancel",
    fallbackLabel = "Use Passcode",
    disableDeviceFallback = false,
  } = options;

  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState("Biometrics");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const checkAvailability = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      setIsAvailable(hasHardware && isEnrolled);
      setBiometricType(getBiometricTypeName(supportedTypes));
    } catch (error) {
      console.error("Error checking biometric availability:", error);
      setIsAvailable(false);
    }
  }, []);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  const authenticate = useCallback(async () => {
    if (!isAvailable) {
      return {
        success: false,
        error: "Biometric authentication is not available",
      };
    }

    setIsAuthenticating(true);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel,
        fallbackLabel,
        disableDeviceFallback,
      });

      if (result.success) {
        return { success: true };
      }

      // Handle different error types
      switch (result.error) {
        case "user_cancel":
          return { success: false, error: "Authentication cancelled by user" };
        case "user_fallback":
          return {
            success: false,
            warning: "User chose fallback authentication",
          };
        case "system_cancel":
          return {
            success: false,
            error: "Authentication cancelled by system",
          };
        case "not_enrolled":
          return { success: false, error: "No biometrics enrolled on device" };
        case "lockout":
          return {
            success: false,
            error: "Too many failed attempts. Try again later.",
          };
        default:
          return { success: false, error: "Authentication failed" };
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return { success: false, error: errorMessage };
    } finally {
      setIsAuthenticating(false);
    }
  }, [
    isAvailable,
    promptMessage,
    cancelLabel,
    fallbackLabel,
    disableDeviceFallback,
  ]);

  return {
    isAvailable,
    biometricType,
    isAuthenticating,
    authenticate,
    checkAvailability,
  };
}
