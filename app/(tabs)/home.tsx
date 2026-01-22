import React, { useMemo, useCallback, useEffect, useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import seed from "@/assets/data/seed-v2.json";
import { db } from "@/firebaseConfig";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  type Timestamp,
} from "firebase/firestore";

type SeedPost = {
  title: string;
  author: string;
  description?: string;
  image?: string; // remote url
};

type FirestorePost = {
  id: string;
  title: string;
  author: string;
  description?: string | null;
  imageUri?: string | null; // local file://... (device-specific)
  createdAt?: Timestamp | null;
};

type FeedItem =
  | ({ kind: "fs" } & FirestorePost)
  | ({ kind: "seed"; id: string } & SeedPost);

function PostCard({ item }: { item: FeedItem }) {
  const title = item.title;
  const author = item.author;
  const description = item.description ?? undefined;

  // Seed uses `image`, Firestore uses `imageUri`
  const imageUrl =
    item.kind === "fs"
      ? (item.imageUri ?? undefined)
      : (item.image ?? undefined);

  return (
    <View className="mb-4 rounded-2xl border border-gray-200 bg-white p-4">
      <View className="mt-1 flex-row items-center">
        <View className="h-8 w-8 items-center justify-center rounded-full border border-gray-300 bg-white p-1.5">
          <MaterialIcons name="person" size={16} color="#6B7280" />
        </View>

        <Text className="ml-2 text-sm text-gray-600">@{author}</Text>

        {/* optional: show "NEW" tag for Firestore posts */}
        {item.kind === "fs" && (
          <View className="ml-2 rounded-full bg-gray-100 px-2 py-0.5">
            <Text className="text-[10px] font-semibold text-gray-700">NEW</Text>
          </View>
        )}
      </View>

      <Text className="mt-2 text-base font-semibold text-gray-900">
        {title}
      </Text>

      {!!description && (
        <Text className="mt-2 text-sm text-gray-800">{description}</Text>
      )}

      {!!imageUrl && (
        <Image
          source={{ uri: imageUrl }}
          className="mt-3 h-48 w-full rounded-xl bg-gray-100"
          resizeMode="cover"
          onError={(e) => {
            console.log("Image load error:", e.nativeEvent);
          }}
        />
      )}
    </View>
  );
}

export default function FeedScreen() {
  const [fsPosts, setFsPosts] = useState<FirestorePost[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "posts"),
      where("createdAt", "!=", null),
      orderBy("createdAt", "desc"),
    );

    const unsub = onSnapshot(q, (snap) => {
      const items: FirestorePost[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          title: data.title,
          author: data.author,
          description: data.description ?? null,
          imageUri: data.imageUri ?? null,
          createdAt: data.createdAt ?? null,
        };
      });

      setFsPosts(items);
    });

    return unsub;
  }, []);

  const seedPosts = useMemo(
    () => (seed as { posts: SeedPost[] }).posts ?? [],
    [],
  );

  const feedData: FeedItem[] = useMemo(() => {
    const fsItems: FeedItem[] = fsPosts.map((p) => ({ ...p, kind: "fs" }));
    const seedItems: FeedItem[] = seedPosts.map((p, idx) => ({
      ...p,
      kind: "seed",
      id: `seed-${idx}`,
    }));
    return [...fsItems, ...seedItems];
  }, [fsPosts, seedPosts]);

  const keyExtractor = useCallback((item: FeedItem) => {
    return item.kind === "fs" ? `fs-${item.id}` : item.id;
  }, []);

  const renderItem = useCallback(({ item }: { item: FeedItem }) => {
    return <PostCard item={item} />;
  }, []);

  return (
    <View className="flex-1 bg-gray-50 px-4 pt-8">
      <Text className="mb-4 text-center text-2xl font-bold text-gray-900">
        Feed
      </Text>

      <FlatList
        data={feedData}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 24 }}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        updateCellsBatchingPeriod={50}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
