import React from 'react'
import { Text, TouchableOpacity } from 'react-native'

export default function CustomButton({
  title, 
  onPress, 
  disabled
} : {
  title: string, 
  onPress: () => void, 
  disabled?: boolean
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.5}
      disabled={disabled}
      className="w-full self-center rounded-xl bg-[#3c87de] px-6 py-3 items-center mt-2.5"
    >
      <Text className="text-md font-bold text-white uppercase">{title}</Text>
    </TouchableOpacity>
  );
}

