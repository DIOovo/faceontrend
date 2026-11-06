/** Demo durations measured from the MP4 containers, not generation/billing lengths.
 * Audited 2026-11-05. Refresh the matching entry when a display video changes.
 * Chipmunks was re-audited after its show object was restored on 2026-11-05.
 */
const DEMO_DURATION_SECONDS: Readonly<Record<string, number>> = {
  "/api/show/MoneyFlex.mp4": 15.046,
  "/api/show/FirstTimeataFancyRestaurant.mp4": 13.605,
  "/api/show/hophophop.mp4": 8.264,
  "/api/show/damonsalvatoreai.mp4": 10.031,
  "/api/show/windowpeeper.mp4": 10.031,
  "/api/show/jme-ai-video.mp4": 10.031,
  "/api/show/halloween-keeponsteppin.mp4": 12.028,
  "https://assets.vidoro.io/millionaire/milliondemo-1.mp4": 10,
  "/api/show/BadTimes.mp4": 15.061,
  "/api/show/bulin47.mp4": 15.023,
  "/api/show/AIArrest.mp4": 6.037,
  "/api/show/dime.mp4": 9.032,
  "/api/show/CoffeeMakingAI.mp4": 15.042,
  "/api/show/JisooAddictedDance.mp4": 14.92,
  "/api/show/FirstTimeinaFancyCafe.mp4": 21.058,
  "/api/show/endofwatch.mp4": 9.4,
  "/api/show/FlamingoFloat.mp4": 8,
  "/api/show/58floor.mp4": 15.133,
  "/api/show/epicmountain2027.mp4": 4,
  "/api/show/ChipmunksDance.mp4": 10,
};

export function getDemoDurationSeconds(src: string | undefined): number | undefined {
  return src ? DEMO_DURATION_SECONDS[src] : undefined;
}
