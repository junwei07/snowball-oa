import React from "react";
import { View, Text, Pressable } from "react-native";

import { useAuth } from "../../contexts/AuthContext"; // adjust path
import { useRouter } from "expo-router";


export default function ProfileScreen() {
  const { user, profile } = useAuth();
  const router = useRouter();

  console.log("Profile data:", profile);
  
  const handleLogout = () => {
    router.replace("/(auth)/login");
  };

  return (
    <View className="flex-1 bg-gray-50 px-6 pt-12">
      <Text className="mb-4 text-center text-2xl font-bold text-gray-900">
        Profile
      </Text>
      <Text className="text-lg font-semibold text-gray-800">Name: {profile?.firstName} {profile?.lastName}</Text>

      <View className="mt-6 rounded-2xl bg-white p-5 shadow">
        {user ? (
          <>
            <Text className="text-base text-gray-700">
              Signed in as{" "}
              <Text className="font-semibold">{user.email ?? "User"}</Text>
            </Text>

            <Pressable
              onPress={handleLogout}
              className="mt-5 items-center rounded-xl bg-red-600 px-4 py-3"
            >
              <Text className="text-base font-semibold text-white">
                Log out
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text className="text-base text-gray-700">
              You’re not signed in.
            </Text>

          </>
        )}
      </View>
    </View>
  );
}
