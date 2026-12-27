import "dotenv/config";
import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { embedMany, generateText } from "ai";
import { splitIntoChunks } from "./src/server/knowledge/chunk";
const bedrock = createAmazonBedrock({ region: "us-east-1" });
const facts: [string, string, string[]][] = [
 ["sábados de 10 a 14","Los sábados abrimos de 10 a 14 h.",["¿A qué hora abren los sábados?","What time do you open on Saturdays?","Wann habt ihr am Samstag geöffnet?","Quais os horários no sábado?"]],
 ["bolsa sin abrir","Solo aceptamos devoluciones con la bolsa sin abrir, hasta 30 días después de la entrega.",["¿Puedo devolver un producto abierto?","Can I return an opened product?","Est-ce que je peux retourner un produit ouvert ?","Posso devolver um produto aberto?"]],
 ["cuota sin interés","Aceptamos tarjetas de crédito en hasta 3 pagos: cada cuota sin interés rige todos los días.",["¿Puedo pagar en cuotas?","Can I pay in installments?","Puis-je payer en plusieurs fois ?","Kann ich in Raten zahlen?"]],
 ["molido para prensa francesa","Enviamos el café en grano o molido para prensa francesa, espresso o filtro sin costo extra.",["¿Me lo pueden mandar molido?","Can you grind the beans for me?","Könnt ihr den Kaffee mahlen?","Vocês moem o café?"]],
 ["La Factura A","Emitimos Factura A y B. La Factura A se pide indicando el CUIT al comprar.",["¿Hacen factura para empresas?","Can I get a business invoice?","Vocês emitem nota fiscal para empresas?","Stellt ihr Firmenrechnungen aus?"]],
 ["taller de barismo","Dictamos un taller de barismo el primer jueves de cada mes, cuesta 25.000 pesos.",["¿Dan cursos?","Do you offer classes?","Proposez-vous des cours ?","Bietet ihr Kurse an?"]],
 ["No hacemos envíos internacionales","No hacemos envíos internacionales, solo dentro de la Argentina.",["¿Mandan a Chile?","Do you ship to Chile?","Livrez-vous au Chili ?","Vocês enviam para o Chile?"]],
];
const main = async () => {
  const gen = await Promise.all(["productos y tuestes de café","historia y sustentabilidad","suscripciones y puntos","envíos, retiros en tienda y embalaje","conservación del café en casa","ventas mayoristas"].map(t => generateText({ model: bedrock("amazon.nova-lite-v1:0"), maxOutputTokens: 1300, prompt: `Escribe en español un documento interno largo (unas 700 palabras) de una cafetería argentina sobre: ${t}. Párrafos con datos concretos inventados. No menciones horarios, devoluciones, cuotas, molienda, facturas, cursos ni envíos al exterior.` })));
  const docs = gen.map((g) => g.text);
  facts.forEach(([, s], i) => { const d = i % docs.length; const p = docs[d].split("\n\n"); p.splice(1 + ((i * 3) % (p.length - 1)), 0, s); docs[d] = p.join("\n\n"); });
  const qs = facts.flatMap(([k,,q]) => q.map((text, n) => ({ k, text, n })));
  const tr = await Promise.all(qs.map(q => q.n === 0 ? q.text : generateText({ model: bedrock("amazon.nova-lite-v1:0"), temperature: 0, prompt: `Traduce al español, solo la traducción: ${q.text}` }).then(r => r.text.trim())));
  const emb = async (v: string[]) => (await embedMany({ model: bedrock.embedding("amazon.titan-embed-text-v2:0"), values: v, maxParallelCalls: 6, maxRetries: 6 })).embeddings;
  const eq = await emb(qs.map(q => q.text)); const et = await emb(tr);
  const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
  for (const [size, overlap] of [[1200,150],[600,100],[350,60]]) {
    const t = Date.now();
    const chunks = docs.flatMap(d => splitIntoChunks(d, { size, overlap }));
    const ec = await emb(chunks);
    const budget = Math.round(6000 / size);
    console.log(`size=${size} chunks=${chunks.length} topK=${budget} embed=${Date.now()-t}ms`);
    for (const [name, score] of [["original", (i: number, c: number[]) => dot(eq[i], c)], ["max(original,translated)", (i: number, c: number[]) => Math.max(dot(eq[i], c), dot(et[i], c))]] as const) {
      const misses: string[] = []; const top: number[] = [];
      qs.forEach((q, i) => { const r = chunks.map((c, j) => ({ c, s: score(i, ec[j]) })).sort((a, b) => b.s - a.s); const at = r.findIndex(x => x.c.includes(q.k)); if (at >= budget || at < 0) misses.push(q.text); else top.push(r[at].s); });
      console.log(`  ${name}: recall ${qs.length - misses.length}/${qs.length}, min hit sim ${Math.min(...top).toFixed(3)}; miss: ${misses.join(" | ")}`);
    }
  }
};
main().catch(e => { console.log("ERR", e.message); process.exit(1); });
