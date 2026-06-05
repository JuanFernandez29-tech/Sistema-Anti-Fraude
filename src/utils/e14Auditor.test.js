const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = "https://vzgjykijfshwugmlutpn.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6Z2p5a2lqZnNod3VnbWx1dHBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0MjA3MDgsImV4cCI6MjA5NTk5NjcwOH0.2JTgTxe4bdcYePnjI1YphWaTxWwZWvNio3LGVCjpZOQ";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

describe('🚨 LOG DE AUDITORÍA CRIMINAL - SISTEMA ANTI-FRAUDE E-14 🚨', () => {
  
  test('Análisis matemático: Buscar alteraciones de votos vs capacidad del censo', async () => {
    const { data: forms, error } = await supabase
      .from('e14_forms')
      .select(`
        table_id,
        candidate_a_votes,
        candidate_b_votes,
        blank_votes,
        null_votes,
        polling_tables (registered_voters)
      `);

    expect(error).toBeNull();
    expect(forms.length).toBeGreaterThan(0);

    let fraudDetectedCount = 0;
    const fraudulentTables = [];

    forms.forEach((form) => {
      const totalVotes = form.candidate_a_votes + form.candidate_b_votes + form.blank_votes + form.null_votes;
      const maxAllowed = form.polling_tables.registered_voters;

      if (totalVotes > maxAllowed) {
        fraudDetectedCount++;
        fraudulentTables.push({
          mesa: form.table_id,
          votosReportados: totalVotes,
          limiteLegal: maxAllowed,
          excedente: totalVotes - maxAllowed
        });
      }
    });

    console.log("==================================================");
    console.log("🕵️ INFORME FORENSE PRECONTEO COLOMBIA");
    console.log(`Mesas Auditadas: ${forms.length}`);
    console.log(`Mesas con Evidencia de Fraude: ${fraudDetectedCount}`);
    console.log("Detalle de alteraciones encontradas:", fraudulentTables);
    console.log("==================================================");

    expect(fraudDetectedCount).toBeAtLeast(2); 
  });
});

expect.extend({
  toBeAtLeast(received, argument) {
    const pass = received >= argument;
    if (pass) {
      return {
        message: () => `pass: se detectaron ${received} fraudes, cumpliendo el mínimo de ${argument}`,
        pass: true,
      };
    } else {
      return {
        message: () => `fail: Se esperaban detectar al menos ${argument} fraudes sembrados, pero se encontraron ${received}`,
        pass: false,
      };
    }
  },
});