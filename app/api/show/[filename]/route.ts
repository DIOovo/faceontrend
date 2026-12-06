import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl, r2Client, r2Configured, R2_PRIVATE_BUCKET } from "@/lib/r2";

const ALLOWED_SHOW_FILES = new Set([
  "ShakeItOffDanceAIshow.mp4",
  "BanditJuiceWRLDshow.mp4",
  "waitingonmyfriesshow.mp4",
  "theboxshow.mp4",
  "EightLegendsshow.mp4",
  "iceicebabyshow.mp4",
  "365Elevatorshow.mp4",
  "DroppedTruckGTA6show.mp4",
  "RidingLionshow.mp4",
  "OhMyCarneAsadashow1.mp4",
  "peitaxishow.mp4",
  "SkibidiBabidiBooshow.mp4",
  "gtagoodbyeshow.mp4",
  "NewJamesBondRevealshow.mp4",
  "LilYachtyWalkoutshow.mp4",
  "JingleBellBrazilDanceshow1.mp4", "JingleBellBrazilDanceshow2.mp4", "JingleBellBrazilDanceshow3.mp4",
  "TeHePerdidoshow1.mp4", "TeHePerdidoshow2.mp4", "TeHePerdidoshow3.mp4",
  "NeverLetHerPayshow1.mp4", "NeverLetHerPayshow2.mp4", "NeverLetHerPayshow3.mp4",
  "DancingWithSantashow.mp4",
  "KingJinAIshow1.mp4", "KingJinAIshow2.mp4", "KingJinAIshow3.mp4",
  "PretendDriveshow1.mp4", "PretendDriveshow2.mp4", "PretendDriveshow3.mp4",
  "PimpWalkEntranceshow1.mp4", "PimpWalkEntranceshow2.mp4",
  "NeedforSpeedshow.mp4", "BabydollDanceshow.mp4", "BabydollDanceduoshow.mp4",
  "giveitallshow.mp4",
  "DogGroomingTimeshow.mp4",
  "LaMujerdelPeloteroshow1.mp4", "LaMujerdelPeloteroshow2.mp4", "LaMujerdelPeloteroshow3.mp4",
  "MisanthropyMemeshow1.mp4", "MisanthropyMemeshow2.mp4", "MisanthropyMemeshow3.mp4",
  "Gangsta'sParadiseAIshow1.mp4", "Gangsta'sParadiseAIshow2.mp4", "Gangsta'sParadiseAIshow3.mp4",
  "husbandshow.mp4",
  "HeyBooComeSlideWithMeshow.mp4",
  "dogCelebrityRedCarpetshow.mp4",
  "DogPoolPartyshow.mp4",
  "ChristmasPajamaDanceshow1.mp4", "ChristmasPajamaDanceshow2.mp4", "ChristmasPajamaDanceshow3.mp4",
  "hotlineblingshow1.mp4", "hotlineblingshow2.mp4", "hotlineblingshow3.mp4",
  "NoScrubsshow1.mp4", "NoScrubsshow2.mp4", "NoScrubsshow3.mp4",
  "DitoAngTinginshow.mp4",
  "Ain’tYouMyGangstaBshow1.mp4", "Ain’tYouMyGangstaBshow2.mp4", "Ain’tYouMyGangstaBshow3.mp4",
  "shutupshow1.mp4", "shutupshow2.mp4", "shutupshow3.mp4",
  "TheOfficeCarAI.mp4",
  "schoolingseniorsshow1.mp4",
  "schoolingseniorsshow2.mp4",
  "schoolingseniorsshow3.mp4",
  "ManchesterUnitedLockerRoomshow1.mp4",
  "ManchesterUnitedLockerRoomshow2.mp4",
  "ManchesterUnitedLockerRoomshow3.mp4",

  "CanIRideDanceshow1.mp4", "CanIRideDanceshow2.mp4", "CanIRideDanceshow3.mp4",
  "ILoveTheSmithsshow1.mp4", "ILoveTheSmithsshow2.mp4", "ILoveTheSmithsshow3.mp4",
  "Imtheoneshow1.mp4", "Imtheoneshow2.mp4", "Imtheoneshow3.mp4",
  "VossiBopshow1.mp4", "VossiBopshow2.mp4", "VossiBopshow3.mp4",
  "FishCutting1.mp4", "FishCutting2.mp4", "FishCutting3.mp4",
  "TinyDesk.mp4",
  "hombro.mp4",
  "burningbridges.mp4",
  "EpicDunk.mp4",
  "myrideisherecar.mp4", "myrideisherecrash.mp4",
  "WassupinaMinute1.mp4", "WassupinaMinute2.mp4", "WassupinaMinute3.mp4", "WassupinaMinute4.mp4", "WassupinaMinute5.mp4", "WassupinaMinute6.mp4", "WassupinaMinute7.mp4",
  "toctoc.mp4",
  "Closingdoorprank.mp4",
  "BicepHeartAI.mp4",
  "MoneyFlex.mp4",
  "FirstTimeataFancyRestaurant.mp4",
  "hophophop.mp4",
  "epicmountain2027.mp4",
  "58floor.mp4",
  "FlamingoFloat.mp4",
  "ChipmunksDance.mp4",
  "endofwatch.mp4",
  "damonsalvatoreai.mp4",
  "windowpeeper.mp4",
  "jme-ai-video.mp4",
  "halloween-keeponsteppin.mp4",
  "BadTimes.mp4",
  "bulin47.mp4",
  "AIArrest.mp4",
  "dime.mp4",
  "couple.mp4",
  "CoffeeMakingAI.mp4",
  "JisooAddictedDance.mp4",
  "JisooAddictedDancedemo.mp4",
  "FirstTimeinaFancyCafe.mp4",
]);

const SHOW_PREFIX = "show";
const SIGNED_URL_EXPIRES_SECONDS = 300;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!ALLOWED_SHOW_FILES.has(filename)) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!r2Configured) {
    return new NextResponse("Storage not configured", { status: 503 });
  }

  const key = `${SHOW_PREFIX}/${filename}`;

  try {
    const signedUrl = await getSignedUrl(
      r2Client(),
      new GetObjectCommand({ Bucket: R2_PRIVATE_BUCKET, Key: key }),
      { expiresIn: SIGNED_URL_EXPIRES_SECONDS }
    );

    const response = NextResponse.redirect(signedUrl, 302);
    response.headers.set("Cache-Control", "private, max-age=60");
    return response;
  } catch {
    return new NextResponse("Sign failed", { status: 500 });
  }
}
