import VoiceDemo from "@/components/voice/VoiceDemo";

/** `/voice-demo?a=sto|salon|kt|vet` opens just that assistant; no parameter — all of them. */
export default async function VoiceDemoPage({ searchParams }: { searchParams: Promise<{ a?: string | string[] }> }) {
  const { a } = await searchParams;
  return <VoiceDemo only={typeof a === "string" ? a : undefined} />;
}
