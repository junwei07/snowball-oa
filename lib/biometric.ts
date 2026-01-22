import * as LocalAuthentication from "expo-local-authentication";

// Types for biometric authentication
export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  warning?: string;
}

interface BiometricCapabilities {
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
  securityLevel: LocalAuthentication.SecurityLevel;
}

// Check if biometric hardware is available
export async function checkBiometricAvailability(): Promise<BiometricCapabilities> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  const supportedTypes =
    await LocalAuthentication.supportedAuthenticationTypesAsync();
  const securityLevel = await LocalAuthentication.getEnrolledLevelAsync();

  return {
    hasHardware,
    isEnrolled,
    supportedTypes,
    securityLevel,
  };
}

// Get human-readable biometric type name
export function getBiometricTypeName(
  types: LocalAuthentication.AuthenticationType[],
): string {
  if (
    types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
  ) {
    return "Face ID";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return "Fingerprint";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return "Iris";
  }
  return "Biometrics";
}
