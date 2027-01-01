const db = require('../config/db');
const env = require('../config/env');

const TIMEOUT_MS = 10000;
let clientPromise;

async function createClient() {
  const common = require('oci-common');
  const language = require('oci-ailanguage');
  // Instance principal: the VM is authorised by a dynamic group, no API key needed
  const authenticationDetailsProvider = await new common.InstancePrincipalsAuthenticationDetailsProviderBuilder().build();
  return new language.AIServiceLanguageClient({ authenticationDetailsProvider });
}

// Replace every detected entity completely, so no characters of it remain visible
function maskEntities(text, entities) {
  return [...entities]
    .sort((a, b) => b.offset - a.offset)
    .reduce((result, e) => `${result.slice(0, e.offset)}[${e.type}]${result.slice(e.offset + e.length)}`, text);
}

// Durations such as "three days" are clinical information; only calendar dates are personal
const isPersonal = (entity) => entity.type !== 'DATE_TIME' || /\d{1,4}[/-]\d{1,2}|\b(19|20)\d{2}\b/.test(entity.text);

async function analyseWithOci(text) {
  if (!clientPromise) {
    clientPromise = createClient().catch((error) => {
      clientPromise = undefined;
      throw error;
    });
  }
  const client = await clientPromise;
  const request = (value) => ({
    compartmentId: env.compartmentId,
    documents: [{ key: '1', text: value, languageCode: 'en' }],
  });

  const pii = await client.batchDetectLanguagePiiEntities({
    batchDetectLanguagePiiEntitiesDetails: request(text),
  });
  const piiDocument = pii.batchDetectLanguagePiiEntitiesResult.documents[0];
  if (!piiDocument) throw new Error('PII detection returned no result');
  const maskedText = maskEntities(text, piiDocument.entities.filter(isPersonal));

  // Key phrases are extracted from the masked text so they cannot leak personal data
  const phrases = await client.batchDetectLanguageKeyPhrases({
    batchDetectLanguageKeyPhrasesDetails: request(maskedText),
  });
  const phraseDocument = phrases.batchDetectLanguageKeyPhrasesResult.documents[0];
  // Drop phrases made from the mask labels themselves, such as "person"
  const labels = new Set(piiDocument.entities.map((entity) => entity.type.toLowerCase()));
  const keyPhrases = (phraseDocument?.keyPhrases || []).map((item) => item.text).filter((item) => !labels.has(item.toLowerCase()));

  return { maskedText, keyPhrases };
}

// Used on a laptop, where instance principals are not available
function analyseWithMock(text) {
  const maskedText = text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[EMAIL]')
    .replace(/\+?\d[\d -]{7,}\d/g, '[PHONE_NUMBER]');
  const words = maskedText.toLowerCase().match(/\b[a-z]{5,}\b/g) || [];
  return { maskedText, keyPhrases: [...new Set(words)].slice(0, 6) };
}

const findByAppointment = (appointmentId) =>
  db.queryOne(
    'SELECT status, key_phrases, masked_text, source FROM symptom_analyses WHERE appointment_id = :appointmentId',
    { appointmentId }
  );

const remove = (appointmentId) =>
  db.execute('DELETE FROM symptom_analyses WHERE appointment_id = :appointmentId', { appointmentId });

async function run(appointmentId, text) {
  await remove(appointmentId);
  if (!text) return;
  await db.execute(
    "INSERT INTO symptom_analyses (appointment_id, status, source) VALUES (:appointmentId, 'PENDING', :source)",
    { appointmentId, source: env.aiMode }
  );

  let timer;
  try {
    const timeout = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Symptom analysis timed out')), TIMEOUT_MS);
    });
    const task = env.aiMode === 'oci' ? analyseWithOci(text) : Promise.resolve(analyseWithMock(text));
    const result = await Promise.race([task, timeout]);
    await db.execute(
      `UPDATE symptom_analyses SET status = 'DONE', key_phrases = :keyPhrases, masked_text = :maskedText
       WHERE appointment_id = :appointmentId`,
      {
        appointmentId,
        keyPhrases: result.keyPhrases.join(', ').slice(0, 2000),
        maskedText: result.maskedText.slice(0, 2000),
      }
    );
  } catch (error) {
    console.error('Symptom analysis failed:', error.message);
    await db.execute("UPDATE symptom_analyses SET status = 'FAILED' WHERE appointment_id = :appointmentId", {
      appointmentId,
    });
  } finally {
    clearTimeout(timer);
  }
}

// Runs in the background: a booking must succeed even if the AI service fails
function start(appointmentId, text) {
  run(appointmentId, text).catch((error) => console.error('Symptom analysis failed:', error.message));
}

module.exports = { start, findByAppointment, maskEntities, isPersonal };
