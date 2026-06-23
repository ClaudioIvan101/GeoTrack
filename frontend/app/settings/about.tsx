import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Modal, Platform } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';

type ModalType = 'terms' | 'privacy' | 'licenses' | null;

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const handleSupport = () => {
    // Redirigir a WhatsApp de Soporte
    const number = '5491112345678';
    const msg = encodeURIComponent('Hola, necesito asistencia con Y-Alerta.');
    const url = `https://wa.me/${number}?text=${msg}`;
    require('react-native').Linking.openURL(url).catch(() => {});
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 40,
        flexGrow: 1,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <MaterialCommunityIcons name="arrow-left" size={22} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Información</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Logo e Info de Versión */}
      <View style={styles.logoSection}>
        <View style={styles.logoIconCircle}>
          <MaterialCommunityIcons name="security" size={54} color="#7D491C" />
        </View>
        <Text style={styles.logoTitle}>Y-Alerta</Text>
        <Text style={styles.logoSubtitle}>Monitoreo Ganadero Inteligente</Text>
        <Text style={styles.versionText}>Versión 1.0.0 (Build 245)</Text>
      </View>

      {/* Sección 1: Legales */}
      <Text style={styles.sectionTitle}>Legales y Privacidad</Text>
      <View style={styles.listCard}>
        <Pressable style={styles.row} onPress={() => setActiveModal('terms')}>
          <View style={styles.rowLeft}>
            <View style={styles.rowIconCircle}>
              <MaterialCommunityIcons name="file-document-outline" size={18} color="#7D491C" />
            </View>
            <Text style={styles.rowText}>Términos y Condiciones</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(15, 15, 16, 0.3)" />
        </Pressable>

        <View style={styles.rowDivider} />

        <Pressable style={styles.row} onPress={() => setActiveModal('privacy')}>
          <View style={styles.rowLeft}>
            <View style={styles.rowIconCircle}>
              <MaterialCommunityIcons name="shield-account-outline" size={18} color="#7D491C" />
            </View>
            <Text style={styles.rowText}>Política de Privacidad</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(15, 15, 16, 0.3)" />
        </Pressable>

        <View style={styles.rowDivider} />

        <Pressable style={styles.row} onPress={() => setActiveModal('licenses')}>
          <View style={styles.rowLeft}>
            <View style={styles.rowIconCircle}>
              <MaterialCommunityIcons name="code-tags" size={18} color="#7D491C" />
            </View>
            <Text style={styles.rowText}>Licencias de Código Abierto</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(15, 15, 16, 0.3)" />
        </Pressable>
      </View>

      {/* Sección 2: Adicionales */}
      <Text style={styles.sectionTitle}>Soporte y Valoración</Text>
      <View style={styles.listCard}>
        <Pressable style={styles.row} onPress={handleSupport}>
          <View style={styles.rowLeft}>
            <View style={styles.rowIconCircle}>
              <MaterialCommunityIcons name="whatsapp" size={18} color="#7D491C" />
            </View>
            <Text style={styles.rowText}>Contacto y Soporte (WhatsApp)</Text>
          </View>
          <MaterialCommunityIcons name="open-in-new" size={16} color="rgba(15, 15, 16, 0.3)" />
        </Pressable>

        <View style={styles.rowDivider} />

        <Pressable style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={styles.rowIconCircle}>
              <MaterialCommunityIcons name="star-outline" size={18} color="#7D491C" />
            </View>
            <Text style={styles.rowText}>Calificar Aplicación</Text>
          </View>
          <MaterialCommunityIcons name="open-in-new" size={16} color="rgba(15, 15, 16, 0.3)" />
        </Pressable>
      </View>

      {/* Pie de página */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>HECHO CON ❤️ PARA Y-ALERTA</Text>
      </View>

      {/* --- MODAL CONTENEDOR DE DOCUMENTOS --- */}
      <Modal
        visible={activeModal !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header del Modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeModal === 'terms'
                  ? 'Términos y Condiciones'
                  : activeModal === 'privacy'
                  ? 'Política de Privacidad'
                  : 'Licencias Open Source'}
              </Text>
              <Pressable onPress={() => setActiveModal(null)} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={20} color="rgba(15, 15, 16, 0.6)" />
              </Pressable>
            </View>

            {/* Scroll del Contenido */}
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {activeModal === 'terms' && (
                <View style={styles.docContainer}>
                  <Text style={styles.docH1}>Términos y Condiciones de Uso de Y-Alerta</Text>
                  <Text style={styles.docDate}>Última actualización: 23 de Junio de 2026</Text>

                  <Text style={styles.docSectionTitle}>1. Aceptación del Servicio</Text>
                  <Text style={styles.docText}>
                    Al descargar, instalar o utilizar la aplicación Y-Alerta, el usuario acepta estar obligado legalmente por estos términos y condiciones. Si no está de acuerdo, le solicitamos abstenerse del uso del software.
                  </Text>

                  <Text style={styles.docSectionTitle}>2. Propósito y Limitaciones del Sistema</Text>
                  <Text style={styles.docText}>
                    Y-Alerta es una herramienta digital de monitoreo del comportamiento y ubicación geográfica de ganado vacuno en base a collares y sensores vinculados a redes LoRaWAN. El usuario comprende y acepta que:
                  </Text>
                  <Text style={styles.docBullet}>
                    • La precisión de la geolocalización depende de la topografía del campo, la cobertura de los Gateways instalados en el establecimiento y factores meteorológicos.
                  </Text>
                  <Text style={styles.docBullet}>
                    • El usuario es el único responsable de la colocación física, mantenimiento periódico y correcto encendido de las baterías de cada collar electrónico.
                  </Text>

                  <Text style={styles.docSectionTitle}>3. Exclusión de Responsabilidad por Pérdidas</Text>
                  <Text style={styles.docText}>
                    Y-Alerta actúa únicamente como una herramienta de apoyo tecnológico. Bajo ninguna circunstancia Y-Alerta, sus desarrolladores o comercializadores serán responsables de la pérdida física de ganado por abigeato (robo), escape del perímetro, muerte por enfermedad o accidentes geográficos dentro del establecimiento rural. El cuidado físico final y resguardo de la hacienda recae íntegramente sobre el productor.
                  </Text>

                  <Text style={styles.docSectionTitle}>4. Modificaciones a los Términos</Text>
                  <Text style={styles.docText}>
                    Nos reservamos el derecho de modificar estos términos de uso para adaptarlos a nuevas normativas, mejoras del sistema de geocercas o cambios del software. Las modificaciones se considerarán aceptadas con el uso continuo de la aplicación.
                  </Text>
                </View>
              )}

              {activeModal === 'privacy' && (
                <View style={styles.docContainer}>
                  <Text style={styles.docH1}>Política de Privacidad de Y-Alerta</Text>
                  <Text style={styles.docDate}>Última actualización: 23 de Junio de 2026</Text>

                  <Text style={styles.docSectionTitle}>1. Datos Recopilados y Origen</Text>
                  <Text style={styles.docText}>
                    Para el correcto funcionamiento del monitoreo perimetral, la aplicación recopila y procesa:
                  </Text>
                  <Text style={styles.docBullet}>
                    • Datos de Cuenta: Nombre completo, correo electrónico y credenciales de acceso seguras.
                  </Text>
                  <Text style={styles.docBullet}>
                    • Datos Geográficos de la Estancia: Coordenadas de los vértices de las geocercas/potreros creados por el usuario.
                  </Text>
                  <Text style={styles.docBullet}>
                    • Datos de Dispositivos: Lecturas de ubicación satelital, nivel de batería de collares LoRaWAN e historial de alarmas de salud o inactividad.
                  </Text>

                  <Text style={styles.docSectionTitle}>2. Uso de la Información</Text>
                  <Text style={styles.docText}>
                    La información de geolocalización satelital y telemetría de batería se utiliza exclusivamente para:
                  </Text>
                  <Text style={styles.docBullet}>
                    • Mostrar la ubicación en tiempo real de los animales en el mapa del establecimiento.
                  </Text>
                  <Text style={styles.docBullet}>
                    • Disparar notificaciones push y alertas críticas en caso de desvíos perimetrales.
                  </Text>

                  <Text style={styles.docSectionTitle}>3. Confidencialidad y Seguridad</Text>
                  <Text style={styles.docText}>
                    Y-Alerta no vende, comercializa ni comparte la ubicación geográfica de sus animales ni los planos de sus potreros con terceros. Toda la transmisión de datos desde los sensores hacia los servidores se realiza de forma encriptada bajo protocolos HTTPS/MQTTS.
                  </Text>

                  <Text style={styles.docSectionTitle}>4. Derechos sobre sus Datos</Text>
                  <Text style={styles.docText}>
                    Usted tiene el derecho de solicitar la eliminación total de sus datos personales, historial de coordenadas y plano del establecimiento a través de nuestro canal de soporte técnico por WhatsApp.
                  </Text>
                </View>
              )}

              {activeModal === 'licenses' && (
                <View style={styles.docContainer}>
                  <Text style={styles.docH1}>Licencias de Software de Código Abierto</Text>
                  <Text style={styles.docDate}>Agradecimientos a las siguientes dependencias de la comunidad:</Text>

                  <Text style={styles.docSectionTitle}>• React Native</Text>
                  <Text style={styles.docText}>
                    Copyright (c) Meta Platforms, Inc. and affiliates.{'\n'}
                    Licensed under the MIT License.
                  </Text>

                  <Text style={styles.docSectionTitle}>• Expo Router</Text>
                  <Text style={styles.docText}>
                    Copyright (c) 2023 Expo.{'\n'}
                    Licensed under the MIT License.
                  </Text>

                  <Text style={styles.docSectionTitle}>• Lucide React Native</Text>
                  <Text style={styles.docText}>
                    Copyright (c) 2020 Lucide Contributors.{'\n'}
                    Licensed under the ISC License.
                  </Text>

                  <Text style={styles.docSectionTitle}>• React Native Maps</Text>
                  <Text style={styles.docText}>
                    Copyright (c) 2016 Airbnb.{'\n'}
                    Licensed under the MIT License.
                  </Text>
                </View>
              )}
            </ScrollView>

            <Button
              label="Cerrar Documento"
              onPress={() => setActiveModal(null)}
              fullWidth
              style={styles.closeBtn}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    marginBottom: 24,
  },
  logoIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...shadow.card,
  },
  logoTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 4,
  },
  logoSubtitle: {
    fontSize: 13,
    color: '#7D491C',
    fontWeight: '600',
    marginBottom: 8,
  },
  versionText: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.45)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  listCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    ...shadow.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
    marginHorizontal: 16,
  },
  footer: {
    marginTop: 'auto',
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.4)',
    letterSpacing: 1,
  },
  // Modal de Documentos
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 16, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.06)',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    marginBottom: 16,
  },
  docContainer: {
    paddingBottom: 20,
  },
  docH1: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 4,
  },
  docDate: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '600',
    marginBottom: 16,
  },
  docSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#7D491C',
    marginTop: 14,
    marginBottom: 6,
  },
  docText: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.7)',
    lineHeight: 18,
    fontWeight: '500',
  },
  docBullet: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.7)',
    lineHeight: 18,
    fontWeight: '500',
    marginTop: 4,
    paddingLeft: 10,
  },
  closeBtn: {
    marginTop: 8,
  },
});
