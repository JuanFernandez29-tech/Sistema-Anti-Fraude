import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://vzgjykijfshwugmlutpn.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6Z2p5a2lqZnNod3VnbWx1dHBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0MjA3MDgsImV4cCI6MjA5NTk5NjcwOH0.2JTgTxe4bdcYePnjI1YphWaTxWwZWvNio3LGVCjpZOQ";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [auditRun, setAuditRun] = useState(false);

  useEffect(() => {
    fetchE14Data();
  }, []);

  const fetchE14Data = async () => {
    setLoading(true);
    const { data: e14Data, error } = await supabase
      .from('e14_forms')
      .select(`
        id,
        candidate_a_votes,
        candidate_b_votes,
        blank_votes,
        null_votes,
        polling_tables (table_number, registered_voters)
      `);

    if (error) {
      console.error("Error cargando datos:", error);
    } else {
      setData(e14Data);
    }
    setLoading(false);
  };

  const handleForensicAudit = () => {
    setAuditRun(true);
    alert("⚠️ ALERTA FORENSE: Escaneo de integridad completado. Revisa las celdas marcadas en ROJO crítico.");
  };

  const renderTableItem = ({ item }) => {
    const totalVotes = item.candidate_a_votes + item.candidate_b_votes + item.blank_votes + item.null_votes;
    const maxCapacity = item.polling_tables?.registered_voters || 0;
    const tableNum = item.polling_tables?.table_number || "??";
    const isFraudulent = totalVotes > maxCapacity;

    return (
      <View style={[styles.tableRow, auditRun && isFraudulent && styles.fraudRow]}>
        <Text style={styles.terminalText}>[MESA ID: {tableNum}]</Text>
        <Text style={styles.terminalText}>  Votos Totales: {totalVotes}</Text>
        <Text style={styles.terminalText}>  Capacidad Máx: {maxCapacity}</Text>
        <Text style={styles.terminalText}>
           Estado: {auditRun ? (isFraudulent ? "❌ SYSTEMA_ALTERADO (FRAUDE)" : "✅ SEGURO") : "PENDIENTE"}
        </Text>
        <Text style={styles.divider}>-----------------------------------</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>📡 E-14 FORENSIC ENGINE // MONITOR ANTI-FRAUDE</Text>
      <Text style={styles.subheader}>ESTADO_DEL_SISTEMA: ACTIVO | NET_MONITOR: COLOMBIA_PRESIDENTIAL</Text>
      <Text style={styles.divider}>===============================================</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#00FF00" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={renderTableItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <TouchableOpacity style={styles.panicButton} onPress={handleForensicAudit}>
        <Text style={styles.buttonText}>[ RUN FORENSIC AUDIT ]</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20 },
  header: { color: '#00FF00', fontSize: 18, fontFamily: 'monospace', fontWeight: 'bold' },
  subheader: { color: '#00AAAA', fontSize: 12, fontFamily: 'monospace', marginTop: 5 },
  divider: { color: '#00FF00', fontFamily: 'monospace', marginVertical: 10 },
  listContainer: { paddingBottom: 20 },
  tableRow: { marginVertical: 5 },
  fraudRow: { backgroundColor: '#330000', borderColor: '#FF0000', borderWidth: 1, padding: 5 },
  terminalText: { color: '#00FF00', fontFamily: 'monospace', fontSize: 14 },
  panicButton: { backgroundColor: '#111', borderColor: '#00FF00', borderWidth: 2, padding: 15, borderRadius: 5, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#00FF00', fontFamily: 'monospace', fontWeight: 'bold', fontSize: 16 },
});