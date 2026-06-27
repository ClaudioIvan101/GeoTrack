import { useRouter } from 'expo-router'
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { Plus, Users, Cpu, Wifi, ChevronRight, Circle } from 'lucide-react-native'

export default function AdminIndex() {
  const router = useRouter()

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.brand}>Consola GeoTrack</Text>
          <View style={styles.statusRow}>
            <Circle color="#22c55e" width={10} height={10} style={styles.statusDot} />
            <Text style={styles.statusText}>Servidor: Online</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/(admin)/alta-cliente')}>
          <Plus color="#000" width={20} height={20} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.cardGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CLIENTES ACTIVOS</Text>
            <Text style={styles.statValue}>14</Text>
            <Text style={styles.statSub}>Estancias</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>HARDWARE HABILITADO</Text>
            <Text style={styles.statValue}>1,250</Text>
            <Text style={styles.statSub}>Nodos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>GATEWAYS EN RED</Text>
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statSub}>Antenas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>ALERTAS DEL SISTEMA</Text>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statSub}>Fallas</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Eventos recientes de infraestructura</Text>
          <TouchableOpacity style={styles.viewAllButton} onPress={() => router.push('/(admin)/trazar-potrero')}>
            <Text style={styles.viewAllText}>Ver todos</Text>
            <ChevronRight color="#94A3B8" width={16} height={16} />
          </TouchableOpacity>
        </View>

        <View style={[styles.eventCard, styles.eventPrimary]}>
          <View style={[styles.eventBullet, { backgroundColor: '#38BDF8' }]} />
          <View style={styles.eventTextWrap}>
            <Text style={styles.eventTime}>Hace 2m</Text>
            <Text style={styles.eventTitle}>Gateway #2 Resistencia conectado</Text>
          </View>
        </View>

        <View style={styles.eventCard}>
          <View style={[styles.eventBullet, { backgroundColor: '#22c55e' }]} />
          <View style={styles.eventTextWrap}>
            <Text style={styles.eventTime}>Hace 15m</Text>
            <Text style={styles.eventTitle}>Cliente Ganadera del Norte S.A. dado de alta</Text>
          </View>
        </View>

        <View style={styles.eventCard}>
          <View style={[styles.eventBullet, { backgroundColor: '#a855f7' }]} />
          <View style={styles.eventTextWrap}>
            <Text style={styles.eventTime}>Hace 1h</Text>
            <Text style={styles.eventTitle}>Actualización de firmware en Nodo #402 completada</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={[styles.navItem, styles.navItemLeft]} onPress={() => router.push('/(admin)/alta-cliente')}>
          <Users color="#94A3B8" width={20} height={20} />
          <Text style={styles.navLabel}>Clientes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navItem, styles.navItemCenter]} onPress={() => {}}>
          <Wifi color="#fff" width={20} height={20} />
          <Text style={styles.navLabelActive}>Consola</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navItem, styles.navItemRight]} onPress={() => router.push('/(admin)/trazar-potrero')}>
          <Cpu color="#94A3B8" width={20} height={20} />
          <Text style={styles.navLabel}>Hardware</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#090A10',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
  },
  headerText: {
    flex: 1,
    paddingRight: 10,
  },
  brand: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 34,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  statusDot: {
    marginRight: 8,
  },
  statusText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 150,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#111827',
    borderRadius: 28,
    padding: 22,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 14,
  },
  statValue: {
    color: '#F8FAFC',
    fontSize: 34,
    fontWeight: '900',
    marginBottom: 8,
  },
  statSub: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeading: {
    marginTop: 6,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
    marginRight: 12,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
    marginRight: 6,
  },
  eventCard: {
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventPrimary: {
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.16)',
  },
  eventBullet: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    marginRight: 14,
  },
  eventTextWrap: {
    flex: 1,
  },
  eventTime: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  eventTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 22,
  },
  bottomNav: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 18,
    minWidth: 92,
  },
  navItemLeft: {
    backgroundColor: 'transparent',
  },
  navItemCenter: {
    backgroundColor: '#111827',
  },
  navItemRight: {
    backgroundColor: 'transparent',
  },
  navLabel: {
    marginTop: 6,
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
  },
  navLabelActive: {
    marginTop: 6,
    fontSize: 11,
    color: '#F8FAFC',
    fontWeight: '800',
  },
})
