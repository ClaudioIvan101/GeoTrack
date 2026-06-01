import { supabaseAdmin } from './lib/supabase.js';

async function testConnection() {
  console.log('--- Probando conexión con Supabase ---');
  try {
    const { data, error } = await supabaseAdmin.from('_test_connection').select('*').limit(1);
    
    // El error 404 de tabla no encontrada suele confirmar que llegamos a Supabase
    // pero si tienes tablas creadas, cámbialo por una real.
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      console.error('❌ Error de conexión:', error.message);
    } else {
      console.log('✅ Conexión establecida con éxito (Supabase respondió).');
    }
  } catch (err) {
    console.error('❌ Error fatal:', err);
  }
}

testConnection();
