import { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'

export default function MainDashboard() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard de Campo</Text>
      <Text style={styles.subtitle}>Bienvenido al panel de operación de campo.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    padding: 24,
  },
  title: {
    color: '#FDFDFD',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    color: '#D1D1D1',
    fontSize: 16,
    textAlign: 'center',
  },
})
