import React, { useMemo, useState } from "react";
import {
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Directory, File, Paths } from "expo-file-system";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useAuth } from "@/contexts/AuthContext";
import { MaterialIcons } from "@expo/vector-icons";

const TITLE_MAX = 25;

async function savePostImageLocal(pickedUri: string, postId: string) {
  const postsDir = new Directory(Paths.document, "posts");
  await postsDir.create({ intermediates: true, idempotent: true });

  const ext = pickedUri.split(".").pop();
  const safeExt = ext && ext.length <= 5 ? ext : "jpg";

  const dest = new File(postsDir, `${postId}.${safeExt}`);
  const src = new File(pickedUri);

  await src.copy(dest);
  return dest.uri;
}

export default function CreatePostScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();

  const defaultAuthor = useMemo(() => {
    const name = profile?.firstName + " " + profile?.lastName;
    return (
      name ||
      user?.email ||
      ""
    );
  }, [profile, user?.email]);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState(defaultAuthor);
  const [description, setDescription] = useState("");
  const [pickedImageUri, setPickedImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permission needed",
        "Allow photo access to attach an image.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });

    if (!result.canceled) {
      setPickedImageUri(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    Alert.alert("Remove image?", "This will remove the attached image.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => setPickedImageUri(null),
      },
    ]);
  };
  

  const validate = () => {
    const t = title.trim();
    const a = author.trim();
    if (!t) return "Title is required.";
    if (t.length > TITLE_MAX)
      return `Title must be ${TITLE_MAX} characters or fewer.`;
    if (!a) return "Author is required.";
    return null;
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPickedImageUri(null);
    setAuthor(defaultAuthor);
  };

  const submit = async () => {
    const err = validate();
    if (err) return Alert.alert("Fix this first", err);
    if (!user?.uid) return Alert.alert("Not signed in", "Please log in first.");

    setSubmitting(true);
    try {
      const postRef = await addDoc(collection(db, "posts"), {
        title: title.trim(),
        author: author.trim(),
        description: description.trim() || null,
        imageUri: null,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });

      if (pickedImageUri) {
        try {
          const localUri = await savePostImageLocal(pickedImageUri, postRef.id);
          await updateDoc(doc(db, "posts", postRef.id), { imageUri: localUri });
        } catch (fileErr: any) {
          console.log("Local image save failed:", fileErr);
          Alert.alert(
            "Image not saved",
            "Your post was created, but the image couldn't be saved locally.",
          );
        }
      }

      resetForm();
      Alert.alert("Posted!", "Your post is live.");
      router.back();
    } catch (e: any) {
      console.log(e);
      Alert.alert("Error", e?.message ?? "Failed to create post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-gray-50"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-6">
          <Text className="mb-4 text-center text-2xl font-bold text-gray-900">
            Create Post
          </Text>

          <Text className="mt-4 text-sm font-medium text-gray-700">
            Title *
          </Text>
          <View className="mt-2 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Max 25 characters"
              maxLength={TITLE_MAX}
              className="text-base text-gray-900"
            />
          </View>
          <Text className="mt-1 text-xs text-gray-500">
            {title.length}/{TITLE_MAX}
          </Text>

          <Text className="mt-4 text-sm font-medium text-gray-700">
            Author *
          </Text>
          <View className="mt-2 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <TextInput
              value={author}
              onChangeText={setAuthor}
              placeholder="Your name / username"
              className="text-base text-gray-900"
            />
          </View>

          <Text className="mt-4 text-sm font-medium text-gray-700">
            Description
          </Text>
          <View className="mt-2 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your post..."
              multiline
              className="min-h-[90px] text-base text-gray-900"
            />
          </View>

          <TouchableOpacity
            // keep pickImage for add/change
            onPress={pickImage}
            className="mt-5 rounded-xl border border-gray-200 bg-white px-4 py-3"
            activeOpacity={0.8}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <MaterialIcons
                  name={pickedImageUri ? "edit" : "add"}
                  size={18}
                  color="#111827"
                />
                <Text className="ml-2 text-sm font-semibold text-gray-900">
                  {pickedImageUri ? "Change image" : "Add an image (optional)"}
                </Text>
              </View>

            </View>
          </TouchableOpacity>

          {pickedImageUri && (
            <View className="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-white">
              <View className="flex-row items-center justify-between px-4 pt-3">
                <Text className="text-xs text-gray-500">Preview</Text>

                <TouchableOpacity onPress={removeImage} activeOpacity={0.8}>
                  <Text className="text-xs font-semibold text-red-500">
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="px-4 pb-4 pt-2">
                <Image
                  source={{ uri: pickedImageUri }}
                  className="h-48 w-full rounded-xl bg-gray-100"
                  resizeMode="cover"
                  onError={(e) =>
                    console.log("Picked image preview error:", e.nativeEvent)
                  }
                />
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={submit}
            disabled={submitting}
            className="mt-6 items-center justify-center rounded-xl bg-black py-3"
            activeOpacity={0.9}
          >
            {submitting ? (
              <ActivityIndicator />
            ) : (
              <Text className="text-base font-semibold text-white">Post</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
