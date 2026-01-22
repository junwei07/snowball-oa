import CustomButton from "@/components/CustomButton";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuth } from "../../contexts/AuthContext";
import { useBiometricAuth } from "../../hooks/biometric";
import { auth, db } from "../../firebaseConfig";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { authenticate } =
      useBiometricAuth({
        promptMessage: "Sign in to Snowball",
        fallbackLabel: "Use Password",
      });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [authError, setAuthError] = useState("");

  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");

  const validateInputs = () => {
    let valid = true;

    setEmailError("");
    setPasswordError("");
    setAuthError("");
    setConfirmPasswordError("");
    setFirstNameError("");
    setLastNameError("");

    if (!EMAIL_REGEX.test(email)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    }
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      valid = false;
    }

    if (isSigningUp) {
      if (!firstName.trim()) {
        setFirstNameError("First name is required.");
        valid = false;
      }
      if (!lastName.trim()) {
        setLastNameError("Last name is required.");
        valid = false;
      }
      if (password !== confirmPassword) {
        setConfirmPasswordError("Passwords do not match.");
        valid = false;
      }
    }

    return valid;
  };

  const handleAuth = async () => {
    if (!validateInputs()) return;

    try {
      let userCredential;

      if (isSigningUp) {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        await setDoc(doc(db, "users", userCredential.user.uid), {
          email: userCredential.user.email,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          createdAt: serverTimestamp(),
        });
      } else {
        userCredential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
      }
      setUser(userCredential.user);

      // Clear on success
      setEmailError("");
      setPasswordError("");
      setAuthError("");
      setConfirmPassword("");
      setConfirmPasswordError("");
      setFirstNameError("");
      setLastNameError("");

      router.replace("/(tabs)/home");
    } catch (err: unknown) {
      const fbErr = err instanceof FirebaseError ? err : null;
      const code = fbErr?.code ?? "unknown";
      const message =
        fbErr?.message ??
        (err instanceof Error ? err.message : "Something went wrong.");

      console.log("Firebase error code:", code);
      console.log("Firebase error message:", message);

      switch (code) {
        case "auth/invalid-email":
          setEmailError("The email address is badly formatted.");
          break;
        case "auth/user-not-found":
          setAuthError("No user found with this email.");
          break;
        case "auth/wrong-password":
          setAuthError("Incorrect password.");
          break;
        case "auth/email-already-in-use":
          setEmailError("This email is already in use.");
          break;
        case "auth/weak-password":
          setPasswordError("Password should be at least 6 characters.");
          break;
        default:
          setAuthError(message);
      }
    }
  };

  const handleBiometricLogin = async () => {
    const result = await authenticate();

    if (result.success) {
      Alert.alert("Login Success", "Welcome back!");
      router.replace("/(tabs)/home");
    } else  {
      Alert.alert("Authentication Failed", result.error);
    } 
  }

  const resetFormForMode = (nextIsSigningUp: boolean) => {
    setAuthError("");
    setEmailError("");
    setPasswordError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setFirstNameError("");
    setLastNameError("");

    if (nextIsSigningUp) {
      // switching into signup
      setConfirmPassword("");
      setFirstName("");
      setLastName("");
    } else {
      // switching into login
      setConfirmPassword("");
      setFirstName("");
      setLastName("");
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 50 : 0}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
      >
        <View className="flex-1 justify-center px-6 py-6">
          <Text className="mt-2 mb-5 self-center text-[24px] font-semibold text-black">
            {isSigningUp ? "Register Account" : "Welcome to Snowball"}
          </Text>

          {isSigningUp && (
            <>
              <Text className="mb-1 text-black py-1.5">First Name</Text>
              <TextInput
                placeholder="First name"
                value={firstName}
                onChangeText={(text) => {
                  setFirstName(text);
                  setFirstNameError("");
                  setAuthError("");
                }}
                className="w-full rounded border border-gray-300 bg-gray-200 px-3"
              />
              {!!firstNameError && (
                <Text className="mt-1 mb-2 w-full text-red-500">
                  {firstNameError}
                </Text>
              )}

              <Text className="mt-2 mb-1 text-black py-1.5">Last Name</Text>
              <TextInput
                placeholder="Last name"
                value={lastName}
                onChangeText={(text) => {
                  setLastName(text);
                  setLastNameError("");
                  setAuthError("");
                }}
                className="w-full rounded border border-gray-300 bg-gray-200 px-3"
              />
              {!!lastNameError && (
                <Text className="mt-1 mb-2 w-full text-red-500">
                  {lastNameError}
                </Text>
              )}
            </>
          )}

          <Text className="mt-2 mb-1 text-black py-1.5">Email</Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setEmailError("");
              setAuthError("");
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            className="w-full rounded border border-gray-300 bg-gray-200 px-3"
          />
          {!!emailError && (
            <Text className="mt-1 mb-2 w-full text-red-500">{emailError}</Text>
          )}

          <Text className="mt-2 mb-1 text-black py-1.5">Password</Text>
          <View className="flex-row items-center rounded border border-gray-300 bg-gray-200 pr-2">
            <TextInput
              placeholder="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setPasswordError("");
                setAuthError("");
              }}
              secureTextEntry={!passwordVisible}
              className="flex-1 px-3"
            />
            <TouchableOpacity
              onPress={() => setPasswordVisible((v) => !v)}
              className="px-1"
              accessible
              accessibilityLabel={
                passwordVisible ? "Hide password" : "Show password"
              }
            >
              <Ionicons
                name={passwordVisible ? "eye" : "eye-off"}
                size={24}
                color="gray"
              />
            </TouchableOpacity>
          </View>
          {!!passwordError && (
            <Text className="mt-1 mb-2 w-full text-red-500">
              {passwordError}
            </Text>
          )}

          {isSigningUp && (
            <View className="mt-2">
              <Text className="mb-1 text-black py-1.5">Confirm Password</Text>
              <View className="flex-row items-center rounded border border-gray-300 bg-gray-200 pr-2">
                <TextInput
                  placeholder="Confirm Password"
                  secureTextEntry={!passwordVisible}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setConfirmPasswordError("");
                    setAuthError("");
                  }}
                  className="flex-1 px-3"
                />
                <TouchableOpacity
                  onPress={() => setPasswordVisible((v) => !v)}
                  className="px-1"
                  accessible
                  accessibilityLabel={
                    passwordVisible ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={passwordVisible ? "eye" : "eye-off"}
                    size={24}
                    color="gray"
                  />
                </TouchableOpacity>
              </View>

              {!!confirmPasswordError && (
                <Text className="mt-1 mb-2 text-red-500">
                  {confirmPasswordError}
                </Text>
              )}
            </View>
          )}

          {!!authError && (
            <Text className="mt-2 mb-2 w-full text-red-500">{authError}</Text>
          )}

          <View className="mt-8">
            <CustomButton
              title={isSigningUp ? "Create Account" : "Log in"}
              onPress={handleAuth}
            />
          </View>

          {!isSigningUp && (
            <View className="mt-6">
              <View className="flex-row items-center">
                <View className="flex-1 h-px bg-gray-300" />
                <Text className="mx-3 text-s text-gray-500">Or Login with</Text>
                <View className="flex-1 h-px bg-gray-300" />
              </View>

              <View className="mt-3">
                <CustomButton
                  title="Biometrics"
                  onPress={handleBiometricLogin}
                />
              </View>
            </View>
          )}

          <View className="mt-4 flex-row items-center justify-center">
            <Text className="text-s text-gray-700">
              {isSigningUp ? "Have an account? " : "New user? "}
            </Text>
            <Pressable
              onPress={() => {
                setIsSigningUp((v) => {
                  const next = !v;
                  resetFormForMode(next);
                  return next;
                });
              }}
              hitSlop={10}
            >
              <Text className="text-s font-semibold text-blue-500 underline">
                {isSigningUp ? "Log in" : "Sign up"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
