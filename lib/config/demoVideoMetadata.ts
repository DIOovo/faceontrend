/** Demo durations measured from the MP4 containers, not generation/billing lengths.
 * Audited 2026-11-05. Refresh the matching entry when a display video changes.
 * Chipmunks was re-audited after its show object was restored on 2026-11-05.
 */
const DEMO_DURATION_SECONDS: Readonly<Record<string, number>> = {
  "/api/show/Imtheoneshow1.mp4": 8.88,
  "/api/show/Imtheoneshow2.mp4": 6.72,
  "/api/show/Imtheoneshow3.mp4": 8.636,
  "/api/show/VossiBopshow1.mp4": 21.848,
  "/api/show/VossiBopshow2.mp4": 22.083,
  "/api/show/VossiBopshow3.mp4": 9.067,
  "/api/show/FishCutting1.mp4": 6.56,
  "/api/show/FishCutting2.mp4": 6.68,
  "/api/show/FishCutting3.mp4": 6.64,
  "/api/show/TinyDesk.mp4": 19.063,
  "/api/show/hombro.mp4": 15.043,
  "/api/show/burningbridges.mp4": 28.833,
  "/api/show/EpicDunk.mp4": 6.24,
  "/api/show/myrideisherecrash.mp4": 5.64,
  "/api/show/myrideisherecar.mp4": 11.56,
  "/api/show/WassupinaMinute1.mp4": 3.6,
  "/api/show/WassupinaMinute2.mp4": 3.6,
  "/api/show/WassupinaMinute3.mp4": 3.48,
  "/api/show/WassupinaMinute4.mp4": 3.52,
  "/api/show/toctoc.mp4": 11.541,
  "/api/show/Closingdoorprank.mp4": 19.967,
  "/api/show/BicepHeartAI.mp4": 7.007,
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
