import React, { useState } from 'react'
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native'
import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'

export default function AltaClienteScreen() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <SafeAreaView className="flex-1 bg-[#1A1A1A]">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <View className="flex-row items-center px-5 py-4 border-b border-[#2A2A2A] bg-[#1A1A1A]">
          <TouchableOpacity onPress={() => router.back()} className="p-2 rounded-full bg-[#262626]/70">
            <ArrowLeft color="#FDFDFD" width={20} height={20} />
          </TouchableOpacity>
          <Text className="text-white text-xl font-semibold ml-4">Registrar Productor</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <View className="bg-[#262626] rounded-[32px] p-6 shadow-lg shadow-black/20">
            <Text className="text-white text-3xl font-bold mb-3">Nuevo Cliente</Text>
            <Text className="text-[#D9D9D9] mb-6 leading-6">
              Completa los datos del productor para generar el acceso y configurar el lote.
            </Text>

            <View className="space-y-5">
              <View>
                <Text className="text-[#FDFDFD] text-sm font-semibold mb-2">Nombre Completo</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Ana María González"
                  placeholderTextColor="#737373"
                  className="bg-[#1A1A1A] border border-[#3D3D3D] rounded-2xl px-4 py-4 text-white"
                />
              </View>

              <View>
                <Text className="text-[#FDFDFD] text-sm font-semibold mb-2">Email del Cliente</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="cliente@estancia.com"
                  placeholderTextColor="#737373"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="bg-[#1A1A1A] border border-[#3D3D3D] rounded-2xl px-4 py-4 text-white"
                />
              </View>

              <View>
                <Text className="text-[#FDFDFD] text-sm font-semibold mb-2">Contraseña Temporal</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#737373"
                  secureTextEntry
                  className="bg-[#1A1A1A] border border-[#3D3D3D] rounded-2xl px-4 py-4 text-white"
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/(admin)/trazar-potrero')}
              activeOpacity={0.85}
              className="mt-8 rounded-3xl bg-[#10B981] px-6 py-4 w-full"
            >
              <Text className="text-black text-center font-bold text-base">Siguiente: Configurar Lote</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
