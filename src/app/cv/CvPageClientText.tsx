"use client";
import { useLanguage } from '@/lib/i18n';

export default function CvPageClientText({ description = false, label = false, previewLabel = false, summaryTitle = false, summary = false }: { description?: boolean; label?: boolean; previewLabel?: boolean; summaryTitle?: boolean; summary?: boolean }) {
  const de = useLanguage() === 'de';
  if (summaryTitle) return <>{de ? 'Datenanalyse und Berufserfahrung' : 'Data analytics experience'}</>;
  if (summary) return <>{de
    ? 'Masterstudent an der TUM im Studiengang Mathematics in Data Science. Bei MediaMarktSaturn habe ich mit SQL und BigQuery Marketingdaten aufbereitet und Dashboards in Looker Studio erstellt. Im Teamprojekt VGI-Flexi haben wir mit Buchungsdaten vorhergesagt, welche Fahrgäste voraussichtlich nicht erscheinen.'
    : 'Mathematics in Data Science master’s student at TUM. At MediaMarktSaturn I prepared marketing data with SQL and BigQuery and built dashboards in Looker Studio. In the VGI-Flexi team project, we used booking data to predict passenger no-shows.'}</>;
  if (label) return <>{de ? 'Lebenslauf' : 'Curriculum Vitae'}</>;
  if (previewLabel) return <>{de ? 'PDF-Vorschau' : 'PDF preview'}</>;
  return description
    ? <>{de ? 'Sehen Sie sich meinen Lebenslauf unten an oder laden Sie ihn herunter.' : 'Preview my CV below, or download a copy for your records.'}</>
    : <>{de ? 'Ali Guliyev: Lebenslauf' : 'Ali Guliyev: CV'}</>;
}
