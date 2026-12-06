export type TemplateFaq = {
  question: string;
  answer: string;
};

export type TemplateEditorialContent = {
  heading: string;
  paragraphs: readonly [string, string];
  aliases?: readonly string[];
  sections?: readonly {
    heading: string;
    paragraphs?: readonly string[];
    subsections?: readonly { heading: string; paragraph: string }[];
  }[];
  faqHeading?: string;
  faqs: readonly TemplateFaq[];
};

const sharedRightsGuidance =
  "You must own or have permission to use every uploaded photo, the depicted likeness, and any other material involved. Your use must also follow the FaceOnTrend Terms, Acceptable Use Policy, and any applicable third-party service terms. FaceOnTrend does not grant rights to third-party characters, music, trademarks, or other protected material.";

const sharedPrivacyGuidance =
  "Photos are processed for required safety checks and AI generation, including image safety screening by fal.ai and processing by other providers described in the Privacy Policy. Generation inputs are cleaned up after the task succeeds or definitively fails, while finished videos are kept in private storage for authorized download. You may request deletion under the Privacy Policy. Third-party providers may apply their own processing and retention rules.";

export const templateEditorialContent: Readonly<Record<string, TemplateEditorialContent>> = {
  "shake-it-off-dance-ai": {
    heading: "What Is the Shake It Off Subway Dance Format?",
    paragraphs: [
      "The Shake It Off subway dance turns a station corridor into a stage for three. In this preview, the lead dancer in a burgundy jacket starts close to the camera, with one dancer on each side. As the shot opens up, the repeating ceiling lights and arches frame the formation. The trio starts with compact upper-body movements, then uses the extra space for low fist pumps and a bouncy jog toward the camera. The finish comes when all three swivel sideways and kick their heels back together.",
      "The choreography works because the lead sells the close-up and the side dancers echo each beat in the wider shot. The template is designed around those three positions. A clear lead photo gives the opening a readable face, while full-body photos help establish the outfit and proportions for the footwork. When generation is available, the center photo will be required. The left and right spots can be cast separately, and the prompt assigns a new fictional dancer to each empty spot. For now, the video on this page previews the choreography and sound.",
    ],
    aliases: ["Shake It Off Subway Dance", "Goofin' It Off", "Subway Trio Dance"],
    sections: [{
      heading: "How to Make a Shake It Off Subway Dance Video",
      subsections: [
        { heading: "Choose the lead and side dancers", paragraph: "Pick one clear photo for the center dancer. Add a separate photo for either side if you want to cast a friend, pet or character there." },
        { heading: "Review the vertical settings", paragraph: "The template is set up for a 13-second routine in 9:16. Resolution options are 480P and 720P when generation is available." },
        { heading: "Watch the routine", paragraph: "Play the preview to see the opening, group steps and finish. Generation is currently paused." },
      ],
    }],
    faqs: [
      { question: "Which dancer leads the subway routine?", answer: "The center dancer leads the opening close-up and stays between the left and right dancers through the finish." },
      { question: "Do I need photos for all three dancers?", answer: "Only the center photo is required. The prompt gives each empty side a new fictional dancer and excludes everyone seen in the reference, including bystanders." },
      { question: "Can I cast a pet in the trio?", answer: "The template can use a clear photo of a pet. Its prompt keeps the pet recognizable and adapts the dance moves to its anatomy." },
      { question: "How long is the subway dance preview?", answer: "The preview is about 13.5 seconds, with sound and vertical 9:16 framing. The output is configured for 13 seconds." },
      { question: "Can I make a Shake It Off video right now?", answer: "Generation is paused. You can watch the subway trio and review the planned casting positions on this page." },
    ],
  },
  "heaven-hug-ai": {
    heading: "What Is the Heaven Hug AI Trend?",
    paragraphs: [
      "The Heaven Hug trend imagines a reunion above the clouds. Two subjects spot each other on a wide stairway, walk toward the same landing, and pause before holding each other. Warm light and a single continuous shot keep the attention on the moment they recognize each other. The format can be used as a remembrance of someone you miss or as a fictional reunion between two subjects you choose. FaceOnTrend builds the scene from the photos you upload and the template’s own scene prompt.",
      "Use one clear subject per photo. Both positions can be people, pets, or characters. If an animal is involved, the embrace adapts to its natural movements, such as leaning into someone’s arms or nuzzling the other pet. A well-lit portrait or a clear older photo works if the face is easy to see, while a fuller pet photo can help show markings and body shape. The clip runs for ten seconds, giving the approach and the embrace time to read on screen.",
    ],
    aliases: ["Heaven Reunion", "Stairway to Heaven Hug", "Abrazo en el Cielo IA"],
    sections: [{
      heading: "How to Make a Heaven Hug AI Video",
      subsections: [
        { heading: "Choose both reunion photos", paragraph: "Upload one authorized photo for each subject. For a pet, keep its face and distinctive markings visible." },
        { heading: "Review the output settings", paragraph: "The ten-second scene defaults to a vertical frame. Choose 480P, 720P or 1080P with Credits and review the quote. A One-Time Pass uses 720P." },
        { heading: "Generate and save the reunion", paragraph: "Watch both subjects approach each other and settle into the embrace. Download the finished MP4 when it is ready." },
      ],
    }],
    faqHeading: "Heaven Hug AI FAQ",
    faqs: [
      { question: "How many photos does the stairway reunion need?", answer: "Two photos are required, one for each subject who walks toward the landing." },
      { question: "Can I make a Heaven Hug video with my dog or cat?", answer: "Yes. A person and a pet can reunite, and two pets can also be paired. The prompt adapts the embrace to their natural movements." },
      { question: "Can I use an old family photo for the reunion?", answer: "Yes, if you have permission to use it and the face is clear. A crop containing just the subject is helpful." },
      { question: "What happens when the two subjects meet?", answer: "They walk toward each other, pause on the landing, and share an embrace. The prompt calls for visible tears on human subjects and natural reactions from pets." },
      { question: "How long is the Heaven Hug video?", answer: "The video runs for ten seconds and defaults to a vertical 9:16 frame. The model generates the motion and audio, so details can vary." },
    ],
  },
  "kung-fu-turkey-ai": {
    heading: "What Is the Kung Fu Turkey AI Trend?",
    paragraphs: [
      "Kung Fu Turkey turns a Thanksgiving dinner into a short comedy scene. The subject starts carving a roast turkey. Before dinner gets any further, the turkey springs off the platter, lands on the table, and challenges the diner. They play off each other through a short exchange: the turkey takes a swing, the diner reacts and answers, and the turkey responds in turn. The camera keeps both sides in the same shot so the joke comes from seeing their reactions together. The roast finishes by reclaiming its platter.",
      "On FaceOnTrend, one photo supplies the diner for the whole clip. A well-lit waist-up photo works for a person, and a clear pet photo can put a dog or cat in the same role. The template creates the roast turkey, the dining table and the timing from its scene instructions. For pets, the movements are adapted to their own anatomy. The exchange is staged as playful slapstick, with a brief surprised reaction and comic sound cues. Preview the whole beat before you download the result.",
    ],
    aliases: ["Karate Turkey AI", "Thanksgiving Turkey Fight", "Pavo Karate IA"],
    sections: [{
      heading: "How to Make a Kung Fu Turkey AI Video",
      subsections: [
        { heading: "Upload one photo of the diner", paragraph: "Use one authorized photo of the person, pet or character who will react to the roast. A clear view of their face and body helps the model carry their appearance through the scene." },
        { heading: "Check the ten-second output", paragraph: "Choose a resolution and review your credit quote. The video defaults to a vertical frame, and the One-Time Pass uses 720P." },
        { heading: "Generate and watch the exchange", paragraph: "Preview the carving setup, the jump from the platter and the two characters’ reactions. Download the finished clip." },
      ],
    }],
    faqHeading: "Kung Fu Turkey AI FAQ",
    faqs: [
      { question: "Do I need a second photo of a turkey?", answer: "One photo casts the diner. The template supplies the roast turkey and dining room." },
      { question: "Does the diner get a turn to fight back?", answer: "Yes. The prompt stages a back-and-forth in which the turkey makes a move, the diner reacts and counters, and the turkey answers." },
      { question: "Can a pet be the diner in Kung Fu Turkey?", answer: "Yes. Upload one clear pet photo. The model adapts the setup and reactions to the pet’s natural movements." },
      { question: "What happens to the carving utensil once the turkey jumps?", answer: "It is placed on the table before the exchange. The scene is played as slapstick." },
      { question: "How long is the Kung Fu Turkey video?", answer: "It runs for ten seconds and defaults to vertical 9:16. Sound is generated with the scene." },
    ],
  },
  "365-elevator-ai": {
    heading: "What Is the 365 Elevator AI Trend?",
    paragraphs: [
      "The 365 Elevator trend is a deadpan two-person edit associated with Sampagne’s track 365. A fixed camera looks into a steel elevator with bright ceiling lights. One person is already standing on the right when the other steps in, turns, and takes the space on the left. They have just enough time for a sidelong glance, a quick phone check or a small adjustment before the camera gets their attention. The joke comes from casting an unexpected pair and giving them very little to say or do.",
      "On FaceOnTrend, your first photo casts the person who is already waiting and your second photo casts the arriving guest. Both photos are required, one for each person. The model uses those two photos for the faces and follows the reference for the staging. The camera sees both people from the front once the guest turns around, so clear chest-up photos with unobstructed faces work well. The template defaults to the 4:3 framing of the uploaded clip and runs for 14 seconds.",
    ],
    aliases: ["365 Elevator Scene", "365 Sampagne Elevator", "Sampagne 365 Elevator Edit"],
    sections: [{
      heading: "How to Make a 365 Elevator AI Video",
      subsections: [
        { heading: "Cast both elevator roles", paragraph: "Add one authorized photo for the person waiting on the viewer’s right and a separate photo for the guest who walks in and takes the left side." },
        { heading: "Review the frame and credit quote", paragraph: "The 14-second edit defaults to 4:3. Choose 480P, 720P or 1080P with Credits and check the displayed quote. A One-Time Pass uses 720P." },
        { heading: "Generate and watch the entrance", paragraph: "Preview the turn, the shared glance and the ending before downloading the video." },
      ],
    }],
    faqHeading: "365 Elevator AI FAQ",
    faqs: [
      { question: "Which role does the first photo play?", answer: "The first photo casts the person who is already waiting on the right as you see the screen." },
      { question: "Why are both elevator photos required?", answer: "Each slot supplies one of the two roles. The model is instructed to use the two uploaded identities throughout and exclude both reference performers." },
      { question: "Can a friend be the person already waiting?", answer: "Yes. Add your friend’s authorized photo first and yours second if you want to enter the elevator." },
      { question: "How long is the 365 Elevator edit?", answer: "FaceOnTrend generates a 14-second video with a 4:3 default frame." },
      { question: "Will my video use the exact song from the reference?", answer: "The template enables sound and uses the reference for rhythm and timing. The generated audio can vary." },
    ],
  },
  "ice-ice-baby-dance-ai": {
    heading: "What Is the Ice Ice Baby Dance AI Trend?",
    paragraphs: [
      "The Ice Ice Baby dance gets its energy from two performers moving as a pair. They trade weight from foot to foot, match each other's arm movements and keep time together on a wet outdoor court. FaceOnTrend gives you the two positions in that routine, so you can cast a friend on each side or take one side yourself. The wide shot leaves room to see the timing in their feet as well as their upper bodies, which is what makes the synchronized moves work.",
      "Pick a clear photo with one subject in each position you want to fill. A well-lit, full-body photo helps establish the outfit and proportions for the wide dance shots. With one upload, the other side is cast as a new fictional dancer. The reference guides the steps, framing and rhythm. Use the left and right labels from the viewer’s perspective. The finished clip is short enough to watch the entire routine before deciding whether to download it.",
    ],
    aliases: ["Ice Baby Dance", "Ice Ice Baby AI Dance", "Ice Ice Baby Duo Dance"],
    sections: [{
      heading: "How to Make an Ice Ice Baby Dance Video",
      subsections: [
        { heading: "Cast the duo", paragraph: "Add one photo to the left or right position, or upload two photos to choose both dancers." },
        { heading: "Review the settings", paragraph: "Check the 12-second, 720P output and the price displayed before starting." },
        { heading: "Watch and download", paragraph: "Preview the full routine with sound and download the finished MP4." },
      ],
    }],
    faqs: [
      { question: "Do I need two photos?", answer: "One photo is enough. Either position can be left empty, and the generator is instructed to cast a new fictional dancer there." },
      { question: "Which side does my photo go on?", answer: "Left and right are from the viewer's perspective. The slot you choose determines your dancer's position." },
      { question: "What makes a good upload?", answer: "Use an authorized, well-lit photo showing one subject clearly. A photo with the face and outfit visible works well for this routine." },
      { question: "Will the original dancers appear?", answer: "The reference guides the routine. The generator is instructed to replace both reference identities in every shot, including when you upload only one photo." },
      { question: "How long is the result?", answer: "The template generates a 12-second clip at 720P. The default framing is vertical 9:16." },
    ],
  },
  "eight-legends-ai": {
    heading: "What Is the Eight Legends AI Portrait Format?",
    paragraphs: [
      "Eight Legends AI follows the opening three portraits of the Cinema: Eight Legends format. Each face emerges from a black background, turns slowly into the light and fades out before the next portrait appears. The high-contrast monochrome treatment puts the expression and head turn at the center of each shot. FaceOnTrend uses the supplied vertical excerpt, which runs about 13 seconds. The demo is silent, so you can see how the lighting, movement and transitions carry the sequence on their own.",
      "Upload one clear photo for the opening portrait, then add up to two more photos for the middle and closing portraits. Each subject gets a separate shot, and the template asks the model to create distinct fictional people for any remaining positions. Use one person or pet per photo. A sharp head-and-shoulders image with an unobstructed face helps the model preserve the features that make each person recognizable when they turn. Preview the full sequence to see how the three portraits read together.",
    ],
    aliases: ["Cinema: Eight Legends", "Eight Legends Portrait Edit"],
    sections: [{
      heading: "How to Make an Eight Legends AI Video",
      subsections: [
        { heading: "Select photos in portrait order", paragraph: "Choose one to three photos in the order you want them to appear. The first photo opens the montage, the second is in the middle, and the third closes it." },
        { heading: "Choose the resolution and check the quote", paragraph: "Select 480P, 720P or 1080P with Credits for the vertical sequence. A One-Time Pass uses 720P." },
        { heading: "Preview the portrait turns and download", paragraph: "Watch the faces emerge and fade in order, then save the finished video." },
      ],
    }],
    faqHeading: "Eight Legends AI FAQ",
    faqs: [
      { question: "Why does Eight Legends have three portrait positions?", answer: "This excerpt follows the opening three portraits. They appear one after another in separate shots." },
      { question: "Which portrait does my first photo replace?", answer: "The first photo always opens the sequence. Add a second for the middle and a third for the closing portrait." },
      { question: "Who appears in an unfilled portrait?", answer: "The template instructs the model to create a different fictional person for each unfilled portrait." },
      { question: "Does this Eight Legends clip use narration?", answer: "The uploaded reference is silent, and the template requests a silent portrait montage without narration or music." },
      { question: "How long is the three-portrait montage?", answer: "The 9:16 reference runs about 12.64 seconds and uses the 13-second pricing tier." },
    ],
  },
  "waiting-on-my-fries-ai": {
    heading: "What Is the Waiting On My Fries AI Trend?",
    paragraphs: [
      "The Waiting On My Fries trend turns a delayed order into a taco-shop comedy sketch. The customer asks about their fries from behind the camera. Two workers in blue aprons realize the order was missed. The coworker in the dark shirt goes to the fryer while the worker in white keeps the customer occupied with a slow dance and a perfectly straight face. The camera stays on the customer’s side of the counter, so the pause, the glance toward the fryer and the customer’s reaction all land in the same handheld scene.",
      "FaceOnTrend’s vertical version gives you the counter dancer’s role from one photo. Add a second photo to cast the coworker, or let the generator create a fictional coworker for you. Choose clear, well-lit photos with one subject in each and the face and upper body visible. The supplied demo runs about 22 seconds and shows the setup, the dance and the return from the fryer. Preview the cast and timing before downloading your own version.",
    ],
    aliases: ["Still Waiting On My Fries", "Oh You Hitting That For Real", "Taco Shop Fries Skit"],
    sections: [{
      heading: "How to Make a Waiting On My Fries AI Video",
      subsections: [
        { heading: "Cast the worker behind the counter", paragraph: "Upload one photo for the white-shirt dancer. Add a second photo if you want to cast the dark-shirt coworker. The customer stays behind the camera." },
        { heading: "Choose a resolution", paragraph: "Pick 480P, 720P or 1080P with Credits and check the quote before you generate. A One-Time Pass uses 720P." },
        { heading: "Preview the dance and download", paragraph: "Watch the setup at the counter and the cutaway toward the fryer, then download your vertical video." },
      ],
    }],
    faqHeading: "Waiting On My Fries AI FAQ",
    faqs: [
      { question: "Which worker does my first photo replace?", answer: "Photo 1 is the white-shirt worker who talks to the customer and dances behind the counter." },
      { question: "Do I need a second photo for the coworker?", answer: "The fryer role is optional. With one photo, the template instructs the model to create a fictional coworker. With two, the second photo supplies that role." },
      { question: "Can I cast someone as the customer?", answer: "The customer stays off camera. The two photo slots are for the workers." },
      { question: "How long is the taco-shop skit?", answer: "The vertical output follows the reference, which is about 22.4 seconds. It uses the 22-second pricing tier." },
      { question: "Will the dancer and the customer say the exact lines?", answer: "The reference guides the timing and reactions. Generated speech, words and audio may vary." },
    ],
  },
  "the-box-ai": {
    heading: "What Is The Box AI Trend?",
    paragraphs: [
      "The Box AI draws on the abrupt change of scene in Roddy Ricch’s music video. The performer dances alone in a parking lot at night, barely reacting when a yellow car flips behind them in a staged burst of light. The next shot takes the same performer to a press podium in front of blue curtains. The contrast between the deadpan dancer, the commotion in the background and the formal briefing makes the sequence work as a short parody.",
      "Use one authorized photo to cast that same lead in both settings. A front-facing shot with the eyes and upper body visible gives the model details to carry from the wide parking-lot shots into the close podium view. The template uses a landscape reference that runs about 19 seconds. Choose a resolution, review the quote and watch the preview all the way through the scene change before downloading. Check the gesture timing and how consistently the result carries the subject’s features between the two scenes.",
    ],
    aliases: ["Roddy Ricch The Box AI", "The Box Car Flip Trend", "The Box Parking Lot Dance"],
    sections: [{
      heading: "How to Make The Box AI Video",
      subsections: [
        { heading: "Upload one photo for both scenes", paragraph: "Choose a clear image of the person, pet or character who will dance in the parking lot and appear at the podium." },
        { heading: "Choose your widescreen resolution", paragraph: "Pick 480P, 720P or 1080P with Credits and review the displayed cost. A One-Time Pass uses 720P." },
        { heading: "Generate and watch the podium reveal", paragraph: "Preview the background stunt and the cut to the briefing, then download your video." },
      ],
    }],
    faqHeading: "The Box AI FAQ",
    faqs: [
      { question: "Do the parking-lot dancer and podium speaker use the same photo?", answer: "Yes. The single upload defines the lead in both scenes." },
      { question: "Can my pet do the parking-lot dance?", answer: "Yes. Use one clear pet photo. The template asks the model to keep the animal’s markings and adapt the movements to its anatomy." },
      { question: "Do I upload a car photo for the flip?", answer: "The car is part of the staged background action. The upload slot is for the performer." },
      { question: "How long is The Box AI video?", answer: "The widescreen output follows the approximately 18.83-second reference and uses the 19-second pricing tier." },
      { question: "Does the output include the original song?", answer: "The reference guides performance and timing. The generated audio can vary, and the original recording is not guaranteed." },
    ],
  },
  "bandit-juice-wrld-ai": {
    heading: "What Is the Bandit Juice WRLD AI Trend?",
    paragraphs: [
      "The Bandit AI trend turns the music-video look of Bandit by Juice WRLD and YoungBoy Never Broke Again into a short performance edit. FaceOnTrend’s example starts on a lawn at night, cuts into a studio lit in blue, and closes on a performer among tall golden grass. The changes in lighting and the close camera work give each part of the verse a different look. Use the preview to see when each of the two featured roles appears. The dark-haired performer in plaid leads the night and studio shots. The blonde performer in the striped top takes over in the field.",
      "Upload two photos, one for the night and blue studio performer and one for the golden grass performer. The two positions keep the people in their assigned scenes when the setting changes. Use sharp chest-up photos with the eyes and mouth visible, and put one subject in each photo. The final clip is 15 seconds in a vertical frame. Check the close-ups and the timing in the preview before you download it.",
    ],
    aliases: ["Bandit AI trend", "Juice WRLD Bandit AI trend", "Bandit YB and Juice WRLD AI trend"],
    sections: [
      {
        heading: "How to Make a Bandit AI Video",
        subsections: [
          { heading: "Upload both role photos", paragraph: "The night and studio slot casts the performer in plaid. The golden grass slot casts the performer in stripes. Add one clear photo to each slot." },
          { heading: "Choose your video quality", paragraph: "Choose 480P, 720P or 1080P with credits. A One-Time Pass uses 720P." },
          { heading: "Watch the scene changes", paragraph: "Preview the night, studio and field shots, then download the finished vertical MP4." },
        ],
      },
    ],
    faqHeading: "Bandit Juice WRLD AI FAQ",
    faqs: [
      { question: "How many photos does the Bandit template require?", answer: "Two photos are required. Upload one for the night and blue studio performer and one for the golden grass performer." },
      { question: "Which role appears in each part of the video?", answer: "The night and blue studio role follows the dark-haired performer in plaid. The golden grass role follows the blonde performer in the striped shirt." },
      { question: "Can I cast myself and a friend?", answer: "Yes. Use one authorized photo per person, one in each slot. A clear chest-up image with the mouth visible works well for the performance." },
      { question: "How long is the Bandit Juice WRLD AI video?", answer: "The template produces a 15-second vertical 9:16 MP4." },
      { question: "Does the clip have sound?", answer: "Sound is enabled. The reference guides the timing and mouth movements, and the generated audio and sync can vary." },
    ],
  },
  "dropped-truck-gta-6-ai": {
    heading: "What Is the Dropped Truck GTA 6 AI Trend?",
    paragraphs: [
      "The Dropped Truck GTA 6 trend is a fan-made car edit that follows a lowered black pickup through a sunlit downtown. The camera starts behind the truck, then cuts around it as it swings sideways and sends smoke across the road. Wider shots put the slide in the middle of the city, and tighter angles show off the wheels, paint and bodywork. In the name, ‘dropped’ refers to the truck’s lowered ride height. On FaceOnTrend, you can put your own truck, car, SUV or van in that featured vehicle’s place with a single photo.",
      "Start with a sharp daylight photo taken from a front corner so the grille, side profile and wheels are all visible. Keep the entire vehicle in frame and use a photo you have permission to upload. Your photo supplies the featured vehicle, while the reference guides the street, camera angles and timing. Background cars stay in their existing roles. The finished edit is a 10-second horizontal clip. Watch the wide and close shots in your preview to see how faithfully the video carries the same paint and bodywork between cuts.",
    ],
    aliases: ["Dropped Truck GTA 6 AI Trend", "GTA 6 truck burnout", "Lowered pickup AI edit"],
    sections: [
      {
        heading: "How to Make a Dropped Truck GTA 6 AI Video",
        subsections: [
          { heading: "Upload your vehicle", paragraph: "Choose one well-lit photo of your car, truck, SUV or van. A front three-quarter view shows the lights, wheels and side together." },
          { heading: "Choose your video quality", paragraph: "Set 480P, 720P or 1080P when using Credits. The generator displays the price before you start." },
          { heading: "Preview and download", paragraph: "Play the 10-second edit to check your vehicle in the wide shots and close-ups, then download the MP4." },
        ],
      },
    ],
    faqHeading: "Dropped Truck GTA 6 AI FAQ",
    faqs: [
      { question: "Which vehicle does my photo replace?", answer: "Your photo replaces the black lowered pickup in the foreground across the clip. The reference supplies the background cars and downtown scene." },
      { question: "Can I use a car instead of a pickup?", answer: "Yes. You can upload a photo of a car, SUV or van. Pick a photo that shows the whole vehicle clearly." },
      { question: "How many photos should I upload?", answer: "Upload one vehicle photo. A well-lit front three-quarter view with the wheels visible gives the model more detail to work with." },
      { question: "What are the video length and format?", answer: "The template generates a 10-second horizontal 16:9 MP4. Choose 480P, 720P or 1080P with Credits. A One-Time Pass uses 720P." },
      { question: "Is this footage from GTA 6?", answer: "The template is based on a fan-made car edit. It uses AI to put your vehicle into the downtown scene." },
    ],
  },
  "riding-lion-ai": {
    heading: "What Is the Riding Lion AI Trend?",
    paragraphs: [
      "The Riding Lion AI trend is a nighttime encounter with an unexpected ending. A person walks along a dark road holding a bottle. A lion comes up beside them, and the person turns to greet it before climbing onto its back. They ride toward the camera as calmly as if their usual ride had just pulled up. The joke is in the reaction: the driver is a full-grown lion, and the rider barely breaks stride. With FaceOnTrend, a single photo supplies the face and appearance of the person in that role.",
      "Choose an authorized photo with one person in clear light. A knees-up or full-body image is useful because the video switches from walking to sitting astride the lion, with the rider’s legs visible during the ride. The reference guides the approach, the mount and the shot down the road. The lion stays in the scene while your subject takes over the human role from the first frame. Generate in a vertical format, then watch the transition and the final ride with sound before downloading the clip.",
    ],
    aliases: ["Riding Lion AI Trend", "Lion Ride AI", "AI lion riding video"],
    sections: [
      {
        heading: "How to Make a Riding Lion AI Video",
        subsections: [
          { heading: "Choose the rider", paragraph: "Upload one clear photo of the person you want to place in the scene. Keep their face visible and include their outfit and legs if you can." },
          { heading: "Set the quality", paragraph: "Choose 480P, 720P or 1080P with Credits. The generator shows the quote before you start." },
          { heading: "Preview the ride", paragraph: "Watch the rider approach and mount the lion, then download your finished vertical MP4." },
        ],
      },
    ],
    faqHeading: "Riding Lion AI FAQ",
    faqs: [
      { question: "How many photos do I need?", answer: "One photo of the rider. A well-lit image that shows their face and most of their body works best." },
      { question: "Who does the photo replace?", answer: "It supplies the identity for the person walking beside the lion and riding on its back. The reference supplies the lion and the nighttime scene." },
      { question: "Can I change the lion?", answer: "This template has one upload slot for the rider. The lion’s appearance and action follow the reference." },
      { question: "How long is the Riding Lion AI video?", answer: "It is about five seconds in vertical 9:16. Credits support 480P, 720P and 1080P. A One-Time Pass uses 720P." },
      { question: "Will the video have sound?", answer: "The reference includes sound and guides the audio cues. Listen to the generated video before sharing because audio details can vary." },
    ],
  },
  "oh-my-carne-asada-ai": {
    heading: "What Is the Oh My Carne Asada AI Trend?",
    paragraphs: [
      "The Oh My Carne Asada meme is all in the delivery. A little chihuahua tilts its head back and holds a howl long enough to sound like a singer taking a solo. Then it looks straight into the camera, eyes wide and mouth moving with the next sounds. The last grin turns the dramatic performance into a reaction clip. FaceOnTrend lets a familiar face deliver those same beats. Try a dog that already looks ready to make a speech, a cat with an unusually serious stare, or a photo of yourself.",
      "Start with one clear photo and choose a subject whose eyes, mouth and chest are visible. Those details help the AI keep a pet’s markings and make the move from howl to stare easy to read. A couch, kitchen or other familiar setting in the photo can guide the background. The reference supplies the movements, pacing and audio cues. When the photo has little background detail, the prompt calls for a softly lit room in neutral tones. The clip is vertical and runs about 13 seconds. Watch the expressions and listen to the sound before you download.",
    ],
    aliases: ["Singing chihuahua meme", "Oh My Carne Asada dog", "Singing dog AI"],
    sections: [
      {
        heading: "How to Make an Oh My Carne Asada AI Video",
        subsections: [
          { heading: "Choose the singer", paragraph: "Upload one sharp photo of your pet or yourself. Face the camera and keep the mouth and eyes visible so the howl and stare read clearly." },
          { heading: "Pick a resolution", paragraph: "Choose 480P, 720P or 1080P for the vertical clip. The generator shows the cost for the selected quality before you start." },
          { heading: "Watch and download", paragraph: "Play the finished clip with sound to check the timing, then download the MP4." },
        ],
      },
    ],
    faqHeading: "Oh My Carne Asada AI FAQ",
    faqs: [
      { question: "How many photos do I need?", answer: "One. Choose a clear photo of the singer with their head and chest visible." },
      { question: "Can I use a cat or a photo of myself?", answer: "Yes. The template works with a dog, cat or a photo of yourself. The movement is adapted to fit the subject’s features." },
      { question: "What background will my video have?", answer: "The photo guides the setting. The prompt calls for natural lighting and a neutral room when the photo has little background detail." },
      { question: "Will the video have sound?", answer: "The reference sound guides the timing of the howl and mouth movements. Exact sound reproduction and timing may vary." },
      { question: "How long is the Oh My Carne Asada AI video?", answer: "The template runs about 13 seconds in a vertical 9:16 frame. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P." },
    ],
  },
  "pet-taxi-ai": {
    heading: "What Is the Pet Taxi AI Trend?",
    paragraphs: [
      "Pet Taxi AI turns a roadside pickup into a ride on the back of a giant pet. In FaceOnTrend’s five-second take, your passenger signals for a ride on a modern Japanese street. The taxi approaches, lowers itself so the passenger can climb aboard, then races away with them. Cast your cat or dog as the taxi to see how its familiar markings look at a much bigger scale.",
      "Use two separate photos. The Passenger photo supplies the person who signals and climbs aboard. The Taxi photo supplies the subject that comes to pick them up, usually a pet. For the passenger, choose a well-lit shot with a visible face. For the taxi, choose a photo that shows the pet’s face, body and distinctive markings. A full-body view gives the model more detail for the moment the passenger climbs on. The template creates the Japanese roadside setting, so you can use photos taken anywhere.",
    ],
    aliases: ["Cat Taxi AI", "Giant pet taxi", "Pet ride AI"],
    faqHeading: "Pet Taxi AI FAQ",
    faqs: [
      { question: "Which photos do I need for Pet Taxi AI?", answer: "Upload one photo in Passenger and one in Taxi. The Passenger takes the ride. The Taxi, usually your pet, picks them up and carries them away." },
      { question: "Can I use a dog for the Pet Taxi video?", answer: "Yes. Add a clear photo of your dog to the Taxi slot. A cat works in the same slot. Choose an image where the animal’s face and markings are easy to see." },
      { question: "Do my photos need to be taken outside?", answer: "You can use indoor or outdoor photos. Pick well-lit images with one clearly visible subject in each. The template supplies the modern Japanese street." },
      { question: "How long is the Pet Taxi AI video?", answer: "The finished video runs for five seconds, from the passenger’s signal to the taxi racing off with them aboard." },
      { question: "What quality can I choose?", answer: "Use Credits for 480P or 720P. A One-Time Pass covers a five-second clip at 720P." },
    ],
  },
"skibidi-babidi-boo-freestyle-ai": {
  "heading": "What Is the Skibidi Babidi Boo Freestyle AI Trend?",
  "paragraphs": [
    "The Skibidi Babidi Boo Freestyle trend turns an expressive recording-booth performance into a one-photo remix. The silver microphone and dark booth frame the performer as the rhythm moves between close-up expressions and hand gestures. The joke comes from the commitment of the delivery: a held expression can do as much as the fast hand movements. You may see the same freestyle called Hibidi Skibidi or Skibidi Babidi Boo AI. On this page, both names refer to the recording booth scene in the preview.",
    "Pick a clear photo with one visible face. The reference drives the rap timing, camera and gestures. Your photo defines the solo performer in the 30-second horizontal generation. A sharp photo with an unobstructed mouth and eyes gives the model a clearer starting point for the performance. Watch the show clip to see the pacing before you generate. You can check your preferred resolution and its price on the page, then preview the mouth movements and gestures before sharing the finished video."
  ],
  "aliases": [
    "Hibidi Skibidi AI",
    "Skibidi Babidi Boo AI",
    "Studio rap freestyle"
  ],
  "faqs": [
    {
      "question": "What photo should I use for Skibidi Babidi Boo Freestyle?",
      "answer": "Choose a clear, well-lit JPG, PNG or WebP photo of one subject. Keep the subject’s face visible and free from heavy shadows."
    },
    {
      "question": "What video settings are available?",
      "answer": "The template uses the 30-second 16:9 tier. Choose 480P, 720P or 1080P with Credits. A One-Time Pass covers 720P."
    },
    {
      "question": "How do I make and download the video?",
      "answer": "Upload your photo, choose your generation option and preview the result. Download it from My Videos or your guest order once it is ready."
    }
  ]
},
"gta-5-goodbye-ai": {
  "heading": "What Is the GTA 5 Goodbye AI Trend?",
  "paragraphs": [
    "The GTA 5 Goodbye trend stages a farewell to Los Santos on a pier at sunset. A departing guest shares a few final moments with the three game characters before leaving in a pink sports car. The scene moves from a wide shot with the cast together to tighter views of the farewell, a parting gift and the drive along the beach. The close-up is where the face in your photo has the most room to read. The rest of the scene puts that reaction in context.",
    "Upload one clear photo for the guest on the far right of the opening group shot. That assignment follows the guest through the farewell, close-up and drive away. Three separate portrait references guide the supporting cast. For a clearer result, use a well-lit portrait of one person with the face in focus. The picture can have its own background because the reference video guides the pier setting and visual style. Watch the demo to see the role you’ll take, then check your result through the switch from the group shot to the close-up. The generator uses a 15-second storyboard, with a horizontal 16:9 frame by default."
  ],
  "aliases": [
    "Goodbye Los Santos",
    "GTA 5 farewell",
    "Sunset pier farewell"
  ],
  "faqs": [
    {
      "question": "What photo should I use for GTA 5 Goodbye?",
      "answer": "Choose a clear, well-lit JPG, PNG or WebP photo of one subject. It goes in the departing guest’s role at the far right of the opening group shot."
    },
    {
      "question": "What video settings are available?",
      "answer": "The template produces 15 seconds and defaults to 16:9. Choose 480P, 720P or 1080P with Credits. A One-Time Pass covers 720P."
    },
    {
      "question": "How do I make and download the video?",
      "answer": "Upload your photo, choose your generation option and preview the result. Download it from My Videos or your guest order once it is ready."
    }
  ]
},
"james-bond-reveal-ai": {
  "heading": "What Is the James Bond Reveal AI Trend?",
  "paragraphs": [
    "The James Bond Reveal AI trend takes its look from a spy teaser. A nearly black frame gives way to a tuxedo and a close-up, with a narrow pool of warm light revealing the lead a little at a time. The gradual change is the center of the scene. It gives the viewer a moment to find the silhouette before the light reaches the face. The FaceOnTrend version uses your photo for the lead and follows the lighting and pacing of the supplied reference. It works as a short dramatic intro or a playful reveal for someone who likes spy films.",
    "A sharp, well-lit photo from the shoulders up gives the model enough detail to keep the face recognizable in shadow. The horizontal reference supplies the reveal sequence and pacing for the 10-second tier. Use a portrait with little motion blur and leave some room around the hair and shoulders. The template styles the subject in a tuxedo, so you can start with a photo taken in everyday clothes. Preview the clip to see how the face reads as the light changes, then download the version you want to keep."
  ],
  "aliases": [
    "New James Bond Reveal",
    "007 reveal",
    "Secret agent reveal AI"
  ],
  "faqs": [
    {
      "question": "What photo should I use for James Bond Reveal?",
      "answer": "Choose a clear, well-lit JPG, PNG or WebP photo of one subject. Keep the subject’s face visible and free from heavy shadows."
    },
    {
      "question": "What video settings are available?",
      "answer": "The template uses the 10-second 16:9 tier. Choose 480P, 720P or 1080P with Credits. A One-Time Pass covers 720P."
    },
    {
      "question": "How do I make and download the video?",
      "answer": "Upload your photo, choose your generation option and preview the result. Download it from My Videos or your guest order once it is ready."
    }
  ]
},
"lil-yachty-walkout-ai": {
  "heading": "What Is the Lil Yachty Walkout AI Trend?",
  "paragraphs": [
    "Lil Yachty Walkout AI puts your uploaded subject at the front of a festival stage entrance. The lead emerges from backstage, raises the microphone and moves down the runway toward a packed crowd, combining confident strides with rhythmic high steps and arm gestures. The surrounding stage, curtains and audience establish the scale of the performance, while changing camera views follow the star from the entrance into the open runway. On FaceOnTrend, your one photo replaces the foreground performer in white, not the black-clad person walking behind him or anyone in the crowd.",
    "Choose a clear, well-lit image with recognizable face, hair, clothing and body details. The uploaded identity stays assigned to the lead across front, side and rear views, with the reference supplying the timing, camera sequence and walkout motion. The supplied video runs for approximately 23.93 seconds, so this template uses the twenty-four-second pricing tier. The full walkout sequence keeps the backstage opening, microphone moment and runway movement together with its reference sound. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P. People, pets and fictional characters can guide the star, with performance gestures adapted to their anatomy. Review the final result for stable identity, natural microphone handling and consistent stage perspective before sharing."
  ],
  "aliases": [
    "Lil Yachty Walkout AI",
    "Festival walkout AI",
    "Lil Yachty stage entrance",
    "Runway walkout AI video"
  ],
  "sections": [
    {
      "heading": "How to Make a Lil Yachty Walkout AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Lead Photo",
          "paragraph": "Choose one clear JPG, PNG or WebP photo. The subject takes the foreground white-clad performer’s position, not a crew or audience role."
        },
        {
          "heading": "2. Choose the Video Quality",
          "paragraph": "The template follows the full supplied walkout sequence. Select a supported resolution and review the quote before generating."
        },
        {
          "heading": "3. Preview the Stage Entrance",
          "paragraph": "Check the identity, microphone gesture and runway movement, then download through your account or guest order."
        }
      ]
    },
    {
      "heading": "Only the White-Clad Lead Is Replaced",
      "paragraphs": [
        "The white shirt and pale trousers identify the replacement target in the reference. The uploaded subject keeps that role through the backstage opening and stage walk, without taking over the black-clad follower or supporting crowd.",
        "The prompt uses your photo for recognizable appearance and asks for coherent identity through every camera angle. It does not ask the model to reproduce the source lead’s face or outfit graphics."
      ]
    },
    {
      "heading": "From Backstage to the Festival Crowd",
      "paragraphs": [
        "The walkout builds from the backstage entrance into a microphone raise and confident, rhythmic movement along the runway. The reference supplies the camera progression and timing.",
        "AI can still vary in facial detail, hands, props and crowd perspective. Preview the completed performance before sharing, particularly where the camera turns to a side or rear view."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for the Lil Yachty Walkout trend?",
      "answer": "FaceOnTrend provides a dedicated Lil Yachty Walkout AI template with one photo upload, a preview and a visible quote. Your subject becomes the lead while the reference supplies the stage sequence."
    },
    {
      "question": "Which character does my photo replace?",
      "answer": "Only the foreground performer in the white shirt and pale trousers. The black-clad person behind, crew and audience are not replacement targets."
    },
    {
      "question": "How long is the video?",
      "answer": "The supplied reference is approximately 23.93 seconds, using the 24-second tier. The complete walkout sequence and reference sound are retained."
    },
    {
      "question": "Can I use a pet or fictional character?",
      "answer": "Yes. The prompt preserves the subject’s species and distinguishing features while adapting the walkout and microphone gestures to its anatomy."
    },
    {
      "question": "What resolutions and prices are available?",
      "answer": "Credits support 480P for 160 Credits, 720P for 400 Credits and 1080P for 1120 Credits. A One-Time Pass supports one 720P generation under the existing pass rules."
    }
  ]
},

"jingle-bell-brazil-dance-ai": {
  "heading": "What Is the Jingle Bell Brazil Dance AI Trend?",
  "paragraphs": [
    "Jingle Bell Brazil Dance AI brings a Christmas dance crew into a blue-lit room for a synchronized routine. Three positions share the frame as the dancers move from a still opening into crossed arms, chest taps, hand-to-mouth gestures and bouncing steps. The trend combines festive Santa hats with Brazilian-funk-style rhythm, creating a playful holiday edit for friends, partners or a small crew. On FaceOnTrend, you can upload one, two or three photos and assign them to the Left, Center and Right positions as seen by the viewer.",
    "Every position is optional, but at least one photo is required. If you leave a position empty, the prompt creates a new fictional AI dancer there rather than keeping the person from the reference or duplicating one of your uploaded subjects. The photos define the recognizable identities; the reference supplies the choreography, lighting, scene and timing. People, pets and fictional characters can guide the cast, with festive clothing and movements adapted to their anatomy. The reference is approximately 15.07 seconds in a portrait frame, billed at the fifteen-second tier. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P. Review the roles, faces and synchronized movements before downloading and sharing."
  ],
  "aliases": [
    "Jingle Bell Brazil Dance AI",
    "Brazilian Christmas dance AI",
    "Jingle Bell funk dance",
    "Christmas dance crew AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Jingle Bell Brazil Dance AI Video",
      "subsections": [
        {
          "heading": "1. Choose Your Dancers",
          "paragraph": "Add 1–3 clear photos in the Left, Center and Right positions. All positions are optional, but at least one photo must be uploaded."
        },
        {
          "heading": "2. Review the Cast and Quality",
          "paragraph": "Empty positions become new fictional AI dancers. Choose a supported resolution and check the price before generating."
        },
        {
          "heading": "3. Preview the Christmas Crew",
          "paragraph": "Check the assigned identities, synchronized gestures and blue-lit scene, then download the completed clip through your account or guest order."
        }
      ]
    },
    {
      "heading": "No Reference Dancers in Empty Positions",
      "paragraphs": [
        "The source dancers are not fallback characters. Whether you upload one, two or three photos, the prompt explicitly excludes every original reference identity.",
        "Unfilled positions become distinct fictional AI dancers. Uploaded subjects must not be cloned into multiple positions, and masks from the reference must not hide their recognizable faces."
      ]
    },
    {
      "heading": "Blue Lights and Synchronized Christmas Steps",
      "paragraphs": [
        "The reference controls the still opening, arm crosses, chest taps and rhythmic bounces. The scene keeps the festive Santa-hat idea while adapting clothing and gestures to the cast.",
        "AI can still vary in facial detail, hands, timing and crowded frames. Inspect the result for stable roles and consistent identities before sharing."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for Jingle Bell Brazil Dance?",
      "answer": "FaceOnTrend offers a dedicated template with 1–3 photo uploads, separate Left, Center and Right roles and a visible quote before generation. Your photos define the cast while the reference supplies the routine."
    },
    {
      "question": "Do I need three photos?",
      "answer": "No. Upload one, two or three photos in the positions you want. At least one photo is required."
    },
    {
      "question": "What happens to the roles I leave empty?",
      "answer": "They become new fictional AI dancers. The prompt forbids keeping the original reference dancers or cloning your uploaded subjects into empty positions."
    },
    {
      "question": "Can pets join the dance?",
      "answer": "Yes. The prompt preserves species and distinctive features while adapting festive outfits and movements to the subject’s anatomy."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The reference is approximately 15.07 seconds, billed at the 15-second tier: 100 Credits for 480P, 250 for 720P or 700 for 1080P. A One-Time Pass supports one 720P generation."
    }
  ]
},

"te-he-perdido-ai": {
  "heading": "What Is the Te He Perdido AI Trend?",
  "paragraphs": [
    "Te He Perdido AI recreates a cinematic moment of finding someone in a crowded club. One person stands above the dance floor, resting their hands on a balcony rail and looking down. The camera follows their gaze into the blue-lit crowd, where a spotlight picks out the second subject looking up. Also associated with the phrase La Tormenta de Arena, the format works as a romantic reunion, a playful friendship edit or a dramatic found-you-in-the-crowd scene. On FaceOnTrend, the first photo is assigned to the balcony and the second photo to the featured person on the dance floor.",
    "Both photos are required, because the scene depends on the exchange between two distinct subjects. Choose clear images with unobstructed features and enough hair, clothing and body detail to support changing camera angles. The prompt keeps each uploaded identity in its assigned location, rather than swapping the roles during the transition or repeating the same person across the crowd. The reference supplies the club atmosphere, camera movement, spotlight and timing; your photos define the two featured subjects. People, pets and fictional characters can guide either role, with posture and movement adapted to their anatomy. Review the balcony close-up, over-the-shoulder transition and dance-floor reveal for consistent identities before sharing."
  ],
  "aliases": [
    "Te He Perdido AI",
    "La Tormenta de Arena AI",
    "Club balcony spotlight AI",
    "Found you in the crowd AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Te He Perdido AI Video",
      "subsections": [
        {
          "heading": "1. Add the Balcony Subject",
          "paragraph": "Upload Image 1 for the person watching from the elevated railing. Choose a clear photo with recognizable features and useful upper-body detail."
        },
        {
          "heading": "2. Add the Dance-Floor Subject",
          "paragraph": "Upload Image 2 for the featured person below, standing among the club crowd and looking up. Both photos are required."
        },
        {
          "heading": "3. Review the Scene and Generate",
          "paragraph": "Review the available specifications and exact price before generating. Check the completed role assignments and spotlight reveal, then download through your account or guest order."
        }
      ]
    },
    {
      "heading": "Balcony First, Dance Floor Second",
      "paragraphs": [
        "Image 1 takes the elevated balcony role shown behind the railing. Image 2 takes the featured dance-floor role singled out from the crowd. The two assignments remain fixed through the cuts and camera changes.",
        "The reference crowd and supporting figures are not replacement targets. The prompt avoids duplicating either uploaded subject into background positions and removes the two original featured identities."
      ]
    },
    {
      "heading": "A Look Across the Crowd",
      "paragraphs": [
        "The effect depends on the connection between the person above and the person below. The balcony reaction, camera transition and upward look on the dance floor should feel like one continuous exchange.",
        "AI results can still vary in facial detail, hands, railings and crowded scenes. Preview the finished video for stable identities and a coherent line of sight before posting."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for Te He Perdido?",
      "answer": "FaceOnTrend provides a dedicated two-photo Te He Perdido setup with separate balcony and dance-floor roles. The reference supplies the club sequence while your photos define the two featured subjects."
    },
    {
      "question": "Do I need two photos?",
      "answer": "Yes. Image 1 is the balcony subject and Image 2 is the person on the dance floor. Both are required."
    },
    {
      "question": "Which photo goes on the balcony?",
      "answer": "The first photo is always the balcony subject. The second photo is always the featured person in the dance-floor spotlight. Swap the photos if you want to swap their roles."
    },
    {
      "question": "Can I use a friend or pet instead of a partner?",
      "answer": "Yes. The scene can feature friends, people, pets or fictional characters you are authorized to use. The prompt adapts the posture and movement to their anatomy."
    },
    {
      "question": "Do the original featured characters stay in the video?",
      "answer": "The two featured reference characters are replacement targets. Your uploaded subjects should keep those roles across the scene, without being copied into the surrounding crowd. Review the result for consistency."
    }
  ]
},

"never-let-her-pay-ai": {
  "heading": "What Is the Never Let Her Pay AI Trend?",
  "paragraphs": [
    "Never Let Her Pay AI turns one uploaded photo into a restaurant comedy with an unexpected way to settle the bill. The diner stops his date from paying, confidently opens a small black pouch and reveals a kitchen sponge instead of a payment card. The waiter’s reaction leads to the punchline: a trip to the kitchen to wash dishes. Also called the sponge wallet meme or the I got this sponge trend, the format depends on the contrast between the polished dinner setting and the practical cleaning tool inside the pouch.",
    "On FaceOnTrend, your photo replaces only the seated diner in the white jacket, not the waiter or the date. The same uploaded identity follows the character from the table through the pouch reveal and into the kitchen. Use a clear, well-lit photo with unobstructed features; the prompt adapts the dinner jacket and movements to your subject. People, pets and fictional characters can take the role while keeping their own species and distinctive appearance. The supplied reference is approximately 11.25 seconds in a portrait frame, billed at the eleven-second tier. Choose 480P, 720P or 1080P with Credits, or generate once at 720P with a One-Time Pass. Review the sponge, pouch and character continuity before sharing."
  ],
  "aliases": [
    "Never Let Her Pay AI",
    "Sponge wallet meme",
    "I got this sponge trend",
    "Restaurant sponge payment AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Never Let Her Pay AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Diner Photo",
          "paragraph": "Choose one clear JPG, PNG or WebP photo for the diner in the white jacket. The waiter and date remain supporting roles."
        },
        {
          "heading": "2. Choose Your Quality",
          "paragraph": "The template follows the full reference sequence. Pick 480P, 720P or 1080P with Credits and check the quote, or use a One-Time Pass at 720P."
        },
        {
          "heading": "3. Review the Sponge Reveal",
          "paragraph": "Check the diner identity, pouch, sponge and final kitchen scene, then preview and download the finished video."
        }
      ]
    },
    {
      "heading": "Only the White-Jacket Diner Is Replaced",
      "paragraphs": [
        "Your subject takes the seated diner’s role at the restaurant table and keeps it through each close-up and kitchen shot. The prompt explicitly excludes the waiter and date from the replacement.",
        "The reference supplies the scene and timing, while your photo supplies the diner’s identity. The white dinner jacket is adapted to the new subject rather than retaining the source actor’s face."
      ]
    },
    {
      "heading": "The Sponge Is the Punchline",
      "paragraphs": [
        "The small yellow-and-green sponge needs to remain recognizable when the pouch opens. It replaces the expected payment card and connects the restaurant scene to the dishwashing ending.",
        "AI can still change small props, hands and fine facial details. Inspect the completed clip rather than assuming that every interaction will match the example."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for Never Let Her Pay?",
      "answer": "FaceOnTrend has a dedicated Never Let Her Pay AI template with one photo upload, three examples and a quote before generation. Your subject takes the white-jacket diner’s role throughout the scene."
    },
    {
      "question": "Which character does my photo replace?",
      "answer": "Only the seated diner wearing the white jacket. The waiter and date are not replacement targets."
    },
    {
      "question": "What happens in the sponge wallet meme?",
      "answer": "The diner stops his date from paying, opens his pouch and reveals a kitchen sponge instead of a card. The scene ends with him being directed to wash dishes."
    },
    {
      "question": "Can a pet play the diner?",
      "answer": "Yes. The prompt preserves species and recognizable features while adapting the dinner jacket and gestures. Review the result for coherent anatomy and prop interactions."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The reference is approximately 11.25 seconds, billed at the 11-second tier: 73 Credits for 480P, 183 for 720P or 513 for 1080P. A One-Time Pass supports one 720P generation."
    }
  ]
},

"dancing-with-santa-ai": {
  "heading": "What Is the Dancing with Santa AI Trend?",
  "paragraphs": [
    "Dancing with Santa AI puts your uploaded subject next to Santa Claus in a cozy Christmas room. The routine combines cheerful side steps, small knee lifts, swaying and arm gestures, with holiday lights, wrapped gifts and a wintry window completing the scene. Also known as Dance with Santa or Bailando con Santa, the format lets you make a festive dance video without filming a performance or arranging a Christmas set. On FaceOnTrend, your single photo replaces the dancer in the red-and-white striped top on the viewer’s right. Santa stays on the left as the dance partner.",
    "Use a clear photo that shows useful face, hair and body details. The prompt keeps the uploaded identity in the same dancer role throughout the routine, with the striped festive outfit adapted to the new subject. People, pets and fictional characters can join Santa, with movement adjusted to their anatomy. The uploaded reference is approximately 15.28 seconds in a portrait frame and uses the fifteen-second pricing tier. Choose 480P, 720P or 1080P with Credits, or generate once at 720P with a One-Time Pass. Review the dance for identity continuity, coherent hands or paws and stable positioning beside Santa before downloading and sharing."
  ],
  "aliases": [
    "Dancing with Santa AI",
    "Dance with Santa",
    "Bailando con Santa",
    "Christmas Santa dance AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Dancing with Santa AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Dancer Photo",
          "paragraph": "Add one clear JPG, PNG or WebP photo. The subject replaces the red-shirt dancer on the right, not Santa. Good lighting and unobstructed features help preserve identity."
        },
        {
          "heading": "2. Choose Your Video Quality",
          "paragraph": "The template uses the complete reference routine. Select 480P, 720P or 1080P with Credits and review the price; a One-Time Pass uses 720P."
        },
        {
          "heading": "3. Preview Your Christmas Dance",
          "paragraph": "Check the subject’s appearance, the partner positions and the dance motion, then download through your account or guest order."
        }
      ]
    },
    {
      "heading": "Your Dancer, With Santa as the Partner",
      "paragraphs": [
        "Only the dancer in the red-and-white striped top is replaced. The prompt keeps Santa, his red suit and white beard, and the festive setting in place. It explicitly prevents the uploaded subject from becoming Santa or being duplicated into both roles.",
        "The reference supplies the choreography, timing, camera and audio. Your photo supplies the replacement dancer’s identity, with the festive outfit and gestures adapted naturally."
      ]
    },
    {
      "heading": "Photo Tips for People and Pets",
      "paragraphs": [
        "Choose a well-lit image with one clear subject. A view showing body and clothing details helps the model interpret knee lifts, side steps and arm movements. Avoid heavy filters and large screenshot borders.",
        "Pets keep their species and distinguishing features, with the striped outfit and dance adapted to their anatomy. AI can still change fine details, so review the completed clip before posting."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for Dancing with Santa?",
      "answer": "FaceOnTrend provides a dedicated Dancing with Santa AI template with one photo upload, a preview and a clear quote. Your subject takes the red-shirt dancer’s place while Santa remains the partner."
    },
    {
      "question": "Which character does my photo replace?",
      "answer": "The woman in the red-and-white striped top on the viewer’s right. Santa Claus on the left stays unchanged. Only one photo is required."
    },
    {
      "question": "Can my pet dance with Santa?",
      "answer": "Yes. Use a clear pet photo. The prompt preserves species and recognizable features while adapting the festive outfit and movements to the animal’s anatomy."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The reference is approximately 15.28 seconds, billed at the 15-second tier: 100 Credits for 480P, 250 for 720P or 700 for 1080P. A One-Time Pass supports one 720P generation."
    },
    {
      "question": "Do I need to dance or record a Christmas video?",
      "answer": "No. Upload an authorized photo and the reference supplies the dance, Santa, setting and timing. Preview the AI result before sharing."
    }
  ]
},

"king-jin-ai": {
  "heading": "What Is the King Jin AI Trend?",
  "paragraphs": [
    "King Jin AI turns one uploaded photo into a confident cinematic entrance. The reference moves from a night street with a bowing crowd to a small lollipop gesture, a walk through a blue-lit corridor and a final city skyline shot. Your photo defines the foreground star across the complete sequence, while the reference supplies the movement, camera angles and scene transitions. The appeal is in the contrast between the dramatic surroundings and the lead’s relaxed expression, with the lollipop moment acting as a small visual beat rather than a dance or lip-sync performance.",
    "On FaceOnTrend, upload one clear, authorized photo with useful face, hair and clothing details. The prompt asks the lead to keep those recognizable features through wide shots and close-ups, without inheriting the original performer’s identity. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P. The supplied reference is approximately 10.04 seconds in a horizontal 16:9 container, using the ten-second pricing tier. People, pets and fictional characters can guide the lead, with gestures adapted to their anatomy. Small props and identity continuity can vary, so review the completed video, especially the lollipop and final close-up, before sharing."
  ],
  "aliases": [
    "King Jin AI trend",
    "King Jin video generator",
    "King Jin entrance AI",
    "Night-street lollipop AI"
  ],
  "sections": [
    {
      "heading": "How to Make a King Jin AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Lead Photo",
          "paragraph": "Choose one clear JPG, PNG or WebP photo. Good lighting and visible hair, face and clothing details help the subject remain recognizable across camera angles."
        },
        {
          "heading": "2. Select Video Quality",
          "paragraph": "Choose a supported resolution and review the quote. The template follows the approximately ten-second reference sequence; a One-Time Pass uses 720P."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Check the street entrance, small lollipop gesture, corridor walk and skyline finish. Preview the result before downloading through your account or guest order."
        }
      ]
    },
    {
      "heading": "Four Connected Scene Beats",
      "paragraphs": [
        "The night street establishes the lead and surrounding crowd. A closer shot highlights the lollipop gesture, followed by the blue corridor walk and city skyline finish. The template uses the supplied reference to retain that order.",
        "The uploaded photo defines the star’s identity and appearance. Supporting people remain background figures; the prompt avoids duplicating the lead across the crowd."
      ]
    },
    {
      "heading": "The Lollipop Detail",
      "paragraphs": [
        "The small prop near the mouth is part of the scene. The prompt specifically asks for a lollipop rather than a cigarette, straw or unrelated object.",
        "AI can still misinterpret small objects or change facial details between cuts. Check the prop, hands and face in the completed video rather than assuming every detail will match the example."
      ]
    },
    {
      "heading": "Three Examples, One Generation Format",
      "paragraphs": [
        "The three uploaded show videos demonstrate the same King Jin scene format. They are equally sized previews, not separate duration choices. The reference file supplies the generation sequence."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for the King Jin trend?",
      "answer": "FaceOnTrend offers a dedicated King Jin AI template with one photo upload, three examples and a visible quote before generation. The reference supplies the street, corridor and skyline sequence while your photo defines the lead."
    },
    {
      "question": "How many photos do I need?",
      "answer": "One clear, authorized photo is required. Choose a well-lit image showing the subject’s recognizable face, hair and clothing."
    },
    {
      "question": "What happens in the King Jin video?",
      "answer": "The lead appears on a night street with a bowing crowd, performs a lollipop gesture, walks through a blue-lit corridor and finishes against a city skyline."
    },
    {
      "question": "Can I use a pet or fictional character?",
      "answer": "Yes. The prompt preserves species and distinguishing features while adapting walking and prop gestures to the subject’s anatomy. Review the result for consistency."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The supplied reference is about 10.04 seconds, billed at the ten-second tier: 67 Credits for 480P, 167 for 720P or 467 for 1080P. The One-Time Pass uses 720P under the existing pass rules."
    }
  ]
},

"pretend-drive-ai": {
  "heading": "What Is the Pretend Drive AI Template?",
  "paragraphs": [
    "Pretend Drive AI turns a single photo into an invisible-car driving meme. Your subject crouches in a low seated pose, holds both hands forward as if steering and glides along a road without any visible vehicle. The humor comes from the complete commitment to driving something that is not there: bent knees, a focused expression and a moving background, all held together through the changing camera angles. On FaceOnTrend, the uploaded photo replaces the only foreground performer. Their recognizable appearance stays with them through the front, side and rear views instead of borrowing the reference performer’s identity.",
    "The supplied reference runs for fifteen seconds and includes road markings, large highway structures and tracking camera movement. It is stored in a horizontal 16:9 file containing a portrait scene with black sidebars. The display examples remove those sidebars for a clearer preview, while the model reference remains unchanged. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P. A clear full-body photo helps the model interpret the squat, balance and steering gesture. People, pets and fictional characters can lead the scene, with motion adapted to their own anatomy. Review the finished video for stable identity, coherent limbs and the absence of a real car before sharing."
  ],
  "aliases": [
    "Pretend Drive AI",
    "Invisible car AI video",
    "Pretend driving meme",
    "Fake driving AI template"
  ],
  "sections": [
    {
      "heading": "How to Make a Pretend Drive AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Driver",
          "paragraph": "Choose one clear JPG, PNG or WebP photo. Show the subject’s full appearance where possible, with good lighting and unobstructed features."
        },
        {
          "heading": "2. Choose Video Quality",
          "paragraph": "The template uses the complete 15-second reference. Choose 480P, 720P or 1080P with Credits and review the quote, or use a One-Time Pass at 720P."
        },
        {
          "heading": "3. Preview the Invisible Ride",
          "paragraph": "Check the subject, crouching pose and steering gesture. The joke needs an invisible vehicle, so review the result before downloading and sharing."
        }
      ]
    },
    {
      "heading": "A Driver Without a Car",
      "paragraphs": [
        "The central effect is the absence of the vehicle. The subject keeps a seated squat and steering gesture while moving along the road. The prompt explicitly excludes a visible car body, wheels, seat, motorcycle or physical steering wheel.",
        "The source supplies the motion and camera sequence. Your uploaded photo supplies the subject’s identity, clothing and appearance. The original performer should not remain in any view."
      ]
    },
    {
      "heading": "One Subject, Consistent From Every Angle",
      "paragraphs": [
        "The camera changes perspective while the subject moves, so a photo that shows more than just the face can help preserve recognizable body and clothing details.",
        "Pets and fictional characters retain their species and distinctive features. The model adapts the pretend-driving gesture rather than forcing every subject into the same human body. AI results can vary, especially around limbs and hovering poses."
      ]
    },
    {
      "heading": "Three Examples of the Same Format",
      "paragraphs": [
        "The three supplied show videos are equally sized previews of the 15-second format. They are examples of the template, not additional duration choices."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for the Pretend Drive meme?",
      "answer": "FaceOnTrend offers a dedicated Pretend Drive AI template with one photo upload, three example videos and a clear quote before generation. The reference supplies the invisible-car motion while your photo defines the performer."
    },
    {
      "question": "Does this template put my subject in a real car?",
      "answer": "No. The intended result is a subject crouching and pretending to steer while gliding along the road. The prompt excludes visible vehicles and driving props."
    },
    {
      "question": "How many photos do I need?",
      "answer": "One photo is required. A clear, well-lit image showing the subject’s full appearance is helpful for the low squat and steering gestures."
    },
    {
      "question": "Can I use a pet or fictional character?",
      "answer": "Yes. The prompt preserves the subject’s species and recognizable appearance, adapting the motion to their anatomy. Review the result for consistency."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The reference is 15 seconds. Credit prices are 100 for 480P, 250 for 720P and 700 for 1080P. The One-Time Pass supports one 720P generation under the existing pass rules."
    }
  ]
},

"pimpwalk-entrance-ai": {
  "heading": "What Is the Pimpwalk Entrance AI Trend?",
  "paragraphs": [
    "Pimpwalk Entrance AI turns two photos into a playful doorway scene: one subject holds the door open while the other makes a slow, low entrance. The routine builds from a relaxed approach into bent knees, a backward lean and an exaggerated dip, before the entrant rises into a close-up. It is also known as the hold-the-door trend or the Pimpwalk entrance meme. On FaceOnTrend, Image 1 defines the person entering and Image 2 defines the friend at the door. Both photos are required, and the two identities keep their roles throughout the scene.",
    "The supplied reference shows a restaurant doorway and runs for approximately 13.6 seconds in a vertical frame. Generation follows that complete sequence, while pricing uses the fourteen-second tier. Choose 480P, 720P or 1080P with Credits, or use a One-Time Pass at 720P. You do not need to learn the walk, record a real entrance or edit the shots yourself. Clear full-body photos help with the crouch, balance and rising movement, while unobstructed faces help the final close-up. People, pets and fictional characters can guide either role, with actions adapted to their anatomy. Review the generated movement and identity consistency before sharing."
  ],
  "aliases": [
    "Pimpwalk Entrance AI",
    "Hold the door trend",
    "Pimp walk entrance meme",
    "Pimpwalk AI video"
  ],
  "sections": [
    {
      "heading": "How to Make a Pimpwalk Entrance AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Person Entering",
          "paragraph": "Add Image 1 for the subject making the low swagger entrance. Choose a clear, well-lit photo with useful face and body details; a full-body image is helpful."
        },
        {
          "heading": "2. Upload the Door Holder",
          "paragraph": "Add Image 2 for the friend keeping the door open. The two uploaded photos define separate roles, not two alternative versions of the same person."
        },
        {
          "heading": "3. Choose Quality and Generate",
          "paragraph": "Choose a supported resolution and review the exact quote. The template follows the approximately 13.6-second source using a 14-second pricing tier, then lets you preview and download the completed video."
        }
      ]
    },
    {
      "heading": "One Entrance, Two Clear Roles",
      "paragraphs": [
        "Image 1 follows the entering performer shown in blue stripes in the reference. Image 2 follows the person in pink holding the door. The prompt keeps each uploaded identity assigned to the same role throughout the entrance and close-up.",
        "Your uploaded subjects replace the two source identities. Their own recognizable appearance and clothing guide the result; the reference supplies the doorway, camera sequence and movement."
      ]
    },
    {
      "heading": "The Slow, Low Pimpwalk",
      "paragraphs": [
        "The visual joke comes from the unhurried entrance: a backward lean, deeply bent knees and a low dip before the close-up. A clear body silhouette gives the AI more information for those movements.",
        "Pets and fictional characters can take either role, with anatomy-appropriate movement. The generated walk, hands, paws and facial details may vary, so inspect the finished clip before posting."
      ]
    },
    {
      "heading": "Two Examples of the Doorway Scene",
      "paragraphs": [
        "Both uploaded show videos are previews of the same format. They are presented at equal size; they are not separate references or different output-duration options."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for Pimpwalk Entrance?",
      "answer": "FaceOnTrend offers a dedicated Pimpwalk Entrance AI template with two clearly labeled photo positions, example videos and a quote before generation. Upload the entrant first and the door holder second."
    },
    {
      "question": "Which photo enters and which holds the door?",
      "answer": "Image 1 is the entering person. Image 2 is the door holder. Both photos are required and retain those assignments through the complete scene."
    },
    {
      "question": "Can I use a pet or fictional character?",
      "answer": "Yes. Upload clear photos of subjects you are authorized to use. The prompt preserves species and recognizable features while adapting the entrance and door-holding actions."
    },
    {
      "question": "How long is the video and what does it cost?",
      "answer": "The reference is approximately 13.6 seconds in 9:16, billed at the 14-second tier: 93 Credits for 480P, 233 for 720P or 653 for 1080P. The One-Time Pass uses 720P under the existing pass rules."
    },
    {
      "question": "Is this the same as the hold-the-door trend?",
      "answer": "Yes. Hold-the-door describes the supporting friend’s role, while Pimpwalk Entrance describes the exaggerated low entrance. This template combines both in one scene."
    }
  ]
},

"babydoll-dance-ai": {
  "heading": "What Is the Babydoll Dance AI Trend?",
  "paragraphs": [
    "Babydoll Dance AI puts your uploaded subject into an upbeat two-step routine with forward bounces, swinging arms, side steps and playful flourishes. The format is inspired by the Babydoll dance associated with Jamie Miller’s song. Instead of filming the choreography yourself, you provide a clear photo and the AI follows the selected reference’s movement, timing and changing camera angles. On FaceOnTrend, choose the street Duo version for one or two photos, or the Group version for one to six. In Duo, Image 1 takes the suit-and-cap dancer’s role and optional Image 2 replaces the partner. In Group, uploaded subjects become distinct lead dancers across close-ups and wider shots.",
    "Choose ten, twenty or thirty seconds. The shorter references use the opening of the full thirty-second routine, keeping the original sequence rather than stretching a short loop. Credits offer 480P, 720P and 1080P; a One-Time Pass supports 720P at the shortest ten-second tier. People, pets and fictional characters can guide the lead, with motion adapted to their anatomy. Other dancers are newly generated fictional people rather than copied reference identities. Use a well-lit image that shows useful body and clothing details, then check the completed dance for movement, identity consistency and audio before sharing."
  ],
  "aliases": [
    "Babydoll dance AI",
    "Babydoll two-step",
    "Baby doll dance challenge",
    "Jamie Miller Babydoll dance"
  ],
  "sections": [
    {
      "heading": "How to Make a Babydoll Dance AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Lead",
          "paragraph": "Choose a clear JPG, PNG or WebP photo. A full-body image helps the AI interpret the bouncing steps and arm movements."
        },
        {
          "heading": "2. Choose Your Clip",
          "paragraph": "Select 10, 20 or 30 seconds, then pick a supported resolution. Review the quote before generating."
        },
        {
          "heading": "3. Preview and Download",
          "paragraph": "Check the lead subject, dance rhythm and continuity, then download the completed clip through your account or guest order."
        }
      ]
    },
    {
      "heading": "The Bouncy Babydoll Two-Step",
      "paragraphs": [
        "The template follows the reference’s forward steps, rhythmic bounces and expressive arm flourishes. Close-ups and wider shots stay in the same sequence, so the lead needs to remain recognizable through every cut.",
        "The Duo version follows the two-person street reference. The Group version follows the larger ensemble outside the pub. Both offer separate 10, 20 and 30-second references."
      ]
    },
    {
      "heading": "Photo Tips for People and Pets",
      "paragraphs": [
        "Show the subject clearly, ideally from head to toe, with good lighting and unobstructed features. Avoid heavy filters and large screenshot borders.",
        "Pets retain their species and distinctive features. AI movement, hands, paws and facial details can vary; inspect the result before posting."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for the Babydoll dance?",
      "answer": "FaceOnTrend offers a dedicated Babydoll Dance AI template with a photo upload and 10, 20 or 30-second options. The reference handles the routine while your photo defines the lead."
    },
    {
      "question": "What dance does the template follow?",
      "answer": "It follows the upbeat Babydoll two-step, including forward bounces, side steps, arm swings and flourishes in the supplied street-dance reference."
    },
    {
      "question": "Can a pet be the lead?",
      "answer": "Yes. Upload a clear pet photo. The prompt preserves species and recognizable features while adapting the dance motion to the subject."
    },
    {
      "question": "Which durations and resolutions can I choose?",
      "answer": "Credits support 10, 20 and 30 seconds at 480P, 720P or 1080P. The One-Time Pass is 720P and uses the shortest 10-second tier."
    },
    {
      "question": "Do the people from the reference stay in my video?",
      "answer": "In Duo, upload one or two photos. In Group, upload one to six. Every unassigned dancer is prompted as a new fictional person, so uploading fewer people must not preserve any reference identity. Review the result for consistency."
    }
  ]
},

"need-for-speed-ai": {
  "heading": "What Is the Need for Speed AI Trend?",
  "paragraphs": [
    "Need for Speed AI turns a photo of your ride into a cinematic street-chase edit. The reference supplies the changing road views, close tracking shots and dramatic corners. Your uploaded subject replaces the featured black Mustang across the full sequence, rather than being pasted onto a single frame.",
    "On FaceOnTrend, the idea goes beyond cars, trucks and SUVs. Choose a bicycle, tractor, go-kart, flying broomstick or even running on foot. Upload one clear photo of the intended replacement, then choose the transport or movement that matches your idea. The AI adapts motion to the subject instead of giving every replacement car wheels or a car body. Choose ten, twenty or thirty seconds; the shorter cuts use the start of the full reference to keep the chase sequence together, with horizontal framing and sound. Choose a resolution and check the Credits quote before starting, or use a One-Time Pass at 720P. You do not need to film a driving sequence yourself. Good lighting and a complete view of the uploaded subject help keep the replacement recognizable when the camera changes angle. Results may vary, so review movement and consistency before sharing."
  ],
  "aliases": [
    "Need for Speed AI",
    "Need for Speed AI car swap",
    "NFS AI video",
    "Need 4 Speed AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Need for Speed AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Ride or Runner",
          "paragraph": "Use one JPG, PNG or WebP photo with the full vehicle or subject clearly visible. A front three-quarter or side view helps show shape and distinguishing details. For running on foot, upload a person photo."
        },
        {
          "heading": "2. Pick Your Transport",
          "paragraph": "Keep Use my photo to follow the uploaded subject, or choose from 21 options including cars, motorcycles, bicycles, tractors, flying objects and running. Match the selection to your photo for clearer results."
        },
        {
          "heading": "3. Generate and Review",
          "paragraph": "Create a 10, 20 or 30-second video in 480P, 720P or 1080P using Credits. The One-Time Pass uses 720P and the shortest 10-second tier. Check the quote before generating, then preview and download the result."
        }
      ]
    },
    {
      "heading": "Your Subject Replaces the Black Mustang",
      "paragraphs": [
        "The replacement target is the featured black Mustang, including its front, side and rear views. Background vehicles are not the upload target. The prompt asks for consistent color, proportions and details through every cut, with no original Mustang left behind.",
        "A bicycle should be pedaled, a runner should use natural strides and a broomstick should hover. AI consistency and motion can vary, especially for unusual transport choices; inspect the finished clip before sharing."
      ]
    },
    {
      "heading": "Photo Tips for a Better Chase",
      "paragraphs": [
        "Use a clear, well-lit image with one main subject. Avoid tightly cropped wheels, obscured bodies and screenshots with large borders. Pick a photo that already shows the transport you want whenever possible.",
        "This is an AI entertainment template. It is not affiliated with or endorsed by the Need for Speed film, game publishers or vehicle manufacturers."
      ]
    }
  ],
  "faqs": [
    {
      "question": "What is the best AI template generator for the Need for Speed trend?",
      "answer": "FaceOnTrend offers a dedicated Need for Speed AI template with one photo upload, 21 transport choices and 10, 20 and 30-second chase options. Preview the example and choose the mode that fits your idea."
    },
    {
      "question": "Can I use a bicycle, tractor or flying broomstick?",
      "answer": "Yes. Choose the corresponding option and upload a clear photo of the intended subject. The prompt adapts the movement to pedaling, heavy wheels or hovering instead of copying car mechanics."
    },
    {
      "question": "Can I replace the car with someone running?",
      "answer": "Yes. Upload a person photo and select Running on foot. The prompt removes the Mustang and asks the person to follow the chase using running strides, without a vehicle."
    },
    {
      "question": "How long is the video and what resolutions are available?",
      "answer": "Choose 10, 20 or 30 seconds in 16:9. Credits support 480P, 720P and 1080P. A One-Time Pass supports one 720P generation at the shortest 10-second tier."
    },
    {
      "question": "Will the black Mustang still appear?",
      "answer": "The prompt explicitly replaces the featured black Mustang across every shot. AI results can still vary, so review the finished edit for consistency."
    }
  ]
},

"bigxthaplug-give-it-all-ai": {
  "heading": "What Is the BigXthaPlug Give It All AI Trend?",
  "paragraphs": [
    "BigXthaPlug Give It All AI brings one uploaded subject into a hanging-microphone rap performance with a supporting crowd. The reference supplies the performance energy, changing camera angles and rhythmic gestures, while your photo defines the lead singer. The intended role is the foreground performer wearing blue in the reference, not a spectator standing behind him. On FaceOnTrend, the uploaded subject keeps their own recognizable appearance instead of automatically inheriting the source singer’s face, build or outfit. You do not need to record yourself rapping or organize a real crowd to try the format.",
    "Choose a clear, authorized photo that shows useful facial, clothing and body details. Those cues also guide the wardrobe and visual world of the newly generated supporting extras. No reference person should remain in the crowd, and the lead should not be duplicated into every background role. Select ten, twenty or thirty seconds: the shorter references use the beginning of the same thirty-second source. The supplied file is 16:9 with black borders, preserved without cropping. Choose 480P, 720P or 1080P and review the quote before generating. Likeness, crowd interpretation, sound and synchronization can vary, so inspect the completed performance before sharing."
  ],
  "aliases": [
    "BigXthaPlug Give It All",
    "Give It All AI",
    "From The Block AI performance",
    "Hanging mic rap AI"
  ],
  "sections": [
    {
      "heading": "How to Make a BigXthaPlug Give It All AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Lead Performer",
          "paragraph": "Add one clear JPG, PNG or WEBP photo up to 5 MB. The subject takes the blue-shirt singer’s role, with their own recognizable features and clothing."
        },
        {
          "heading": "2. Choose Duration and Resolution",
          "paragraph": "Select 10, 20 or 30 seconds, then 480P, 720P or 1080P. Review the Credits or One-Time Pass quote and confirm photo permissions."
        },
        {
          "heading": "3. Review the Performance and Crowd",
          "paragraph": "Check the lead identity, microphone placement and background cast, then download through the existing account or guest-order flow."
        }
      ]
    },
    {
      "heading": "One Uploaded Lead, Not a Background Spectator",
      "paragraphs": [
        "The photo is assigned to the foreground performer at the hanging microphone throughout the clip. The blue-shirt singer is a positional reference, not an instruction to copy his appearance.",
        "People, pets and illustrated subjects can guide the lead. The prompt adapts performance gestures to their own anatomy while keeping the uploaded identity consistent across angles."
      ]
    },
    {
      "heading": "A New Crowd That Fits Your Subject",
      "paragraphs": [
        "Supporting extras are generated as distinct fictional characters. Their clothes and styling should suit visual cues in the uploaded photo rather than retaining the original audience.",
        "Protective clothing, formal outfits or sportswear can guide different supporting ensembles. This is an AI interpretation, not a guaranteed character-universe detector; clearer visual context helps. No extra crowd photos are required."
      ]
    },
    {
      "heading": "Choose a 10, 20 or 30-Second Performance",
      "paragraphs": [
        "The 10-second version follows the first ten seconds of the reference; the 20-second version follows its first twenty seconds. The 30-second version uses the original reference. These are duration choices, not separate scenes.",
        "The source remains unchanged in Cloudflare. Shorter references are prepared once and stored separately, so no video trimming is needed for each generation request."
      ]
    },
    {
      "heading": "Output Specifications and Credits",
      "paragraphs": [
        "The output uses 16:9. At 480P / 720P / 1080P, ten seconds costs 67 / 167 / 467 Credits, twenty seconds costs 133 / 333 / 933 Credits and thirty seconds costs 200 / 500 / 1400 Credits.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without also spending Credits. Explore Tiny Desk AI, JME AI Video or Gangsta’s Paradise AI for other performance formats."
      ]
    }
  ],
  "faqHeading": "BigXthaPlug Give It All AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "One photo of the lead performer. No photos of the crowd are required."
    },
    {
      "question": "Which person does my photo control?",
      "answer": "The foreground lead singer wearing blue in the reference. The uploaded subject is not assigned to a background person."
    },
    {
      "question": "Will people from the original video remain?",
      "answer": "The prompt excludes all reference people, including the lead, supporting performers and spectators. Background extras are new fictional characters styled to fit your photo’s visual context."
    },
    {
      "question": "What is the difference between the three durations?",
      "answer": "The ten- and twenty-second references start at the same point as the original and stop earlier. Thirty seconds uses the full source. All three are selectable in the generator."
    },
    {
      "question": "Does my subject have to wear blue denim?",
      "answer": "No. The photo supplies the subject’s own appearance and clothing. The blue shirt only identifies the lead role in the reference."
    },
    {
      "question": "How much does it cost?",
      "answer": "At 480P / 720P / 1080P: 10 seconds costs 67 / 167 / 467 Credits; 20 seconds costs 133 / 333 / 933; 30 seconds costs 200 / 500 / 1400. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Are the original song and lip synchronization guaranteed?",
      "answer": "No exact audio, voice or frame-perfect synchronization is guaranteed. Review the output and relevant music rights before posting. Definitively failed Credits tasks release reserved Credits; One-Time Pass uses its separate recovery workflow."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for Give It All?",
      "answer": "FaceOnTrend provides a dedicated one-photo workflow, three duration choices and instructions for a new context-matching crowd. Preview the example and check the finished result to decide whether it fits your project."
    }
  ]
},
"dog-grooming-time-ai": {
  "heading": "What Is the Dog Grooming Time AI Trend?",
  "paragraphs": [
    "Dog Grooming Time AI turns one pet photo into a comic salon scene where the usual grooming routine goes off script. A pet on a blue grooming table reacts to approaching clippers, dodges the grooming attempt and eventually takes over the tool itself. The payoff is a playful reversal, with a surprised groomer receiving the unexpected haircut instead. FaceOnTrend uses your uploaded photo to define the main pet while the reference guides the room, camera progression and performance timing. You do not need to film your pet at a salon or put an animal near real grooming equipment.",
    "Choose a clear, authorized photo with the pet’s face, ears, fur markings and some body context visible. The reference is ten seconds in a portrait frame; the displayed show is approximately 9.04 seconds in landscape and is a preview rather than another generation format. New generations use the ten-second 9:16 tier at 480P, 720P or 1080P. Supporting groomers are fictional AI adults, not uploaded subjects or retained source people. The prompt keeps the gag harmless and avoids injury or real distress. Animal likeness, paws, clipper handling and sound may vary, so inspect the complete result before downloading or posting."
  ],
  "aliases": [
    "My dog when it's grooming time",
    "Dog grooming AI trend",
    "Dog shaves groomer",
    "Groomer vs dog AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Dog Grooming Time AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Clear Photo",
          "paragraph": "Choose one sharp JPG, PNG or WEBP photo up to 5 MB. Keep the subject’s features visible and confirm you have permission to use it."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the 10-second 9:16 format. Review the Credits or One-Time Pass quote before starting."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Inspect the complete scene and subject continuity, then download through the existing account or guest-order flow."
        }
      ]
    },
    {
      "heading": "The Pet and Groomer Role Reversal",
      "paragraphs": [
        "The reference supplies the salon staging and clipper gag. Your uploaded pet stays in the animal role throughout, with its own recognizable species and markings.",
        "The prompt requests fictional adult groomers and a harmless comic haircut. This is generated entertainment, not a demonstration of real animal handling."
      ]
    },
    {
      "heading": "Photo Tips for Recognizable Results",
      "paragraphs": [
        "Use one intended subject per photo with even lighting and unobstructed features. A wider view supplies useful information about proportions, clothing or fur.",
        "Avoid heavy blur, strong filters and crowded group photos. AI movement and likeness can vary, so check the complete video before publishing."
      ]
    },
    {
      "heading": "Video Specifications and Pricing",
      "paragraphs": [
        "The configured 10-second 9:16 tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. Display examples may have different playback lengths; the generator quote uses the configured reference tier.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without also spending Credits. Explore Dancing Dog Pool Party AI or Christmas Pajama Dance AI for more playful formats."
      ]
    }
  ],
  "faqHeading": "Dog Grooming Time AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "One clear photo of the main subject. No second photo or background upload is required."
    },
    {
      "question": "Who appears as the groomer?",
      "answer": "A new fictional adult AI character. One uploaded photo defines only the pet; no groomer photo is needed."
    },
    {
      "question": "Does the original subject remain in the video?",
      "answer": "The prompt uses the uploaded subject’s own recognizable appearance rather than the original source identity. AI results can vary, so inspect the output."
    },
    {
      "question": "What format and resolutions can I choose?",
      "answer": "Generation uses the 10-second 9:16 tier at 480P, 720P or 1080P. The shows are previews rather than additional output-duration choices."
    },
    {
      "question": "How much does it cost?",
      "answer": "The costs are 67 / 167 / 467 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I buy without signing in?",
      "answer": "One-Time Pass supports guest checkout; Credits generation requires sign-in. Keep the same browser session for guest orders and save the downloaded result."
    },
    {
      "question": "Will the movements and sound match exactly?",
      "answer": "Exact gestures, sound and synchronization are not guaranteed. A definitively failed Credits task releases reserved Credits; One-Time Pass follows its separate recovery workflow. Review music rights before posting."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for this trend?",
      "answer": "FaceOnTrend provides a dedicated one-photo workflow, a visible example and clear resolution-based pricing. Preview the format and check the result to decide whether it fits your project."
    }
  ]
},
"la-mujer-del-pelotero-ai": {
  "heading": "What Is the La Mujer del Pelotero AI Trend?",
  "paragraphs": [
    "La Mujer del Pelotero AI turns one photo into a playful solo dance driven by a baseball-bat-style arm swing, rolling hands and small steps toward the camera. The routine gives the subject a series of clear gestures rather than requiring a complicated dance recording. On FaceOnTrend, your uploaded photo defines the dancer’s recognizable appearance while the supplied reference guides the movement order, framing and timing. You do not need to perform the choreography, film a separate background or prepare a matching outfit before starting.",
    "Upload one sharp photo of a subject you are authorized to depict. The source measures approximately 10.63 seconds in vertical 9:16 and uses the eleven-second pricing tier. Three examples show the format with different appearances; their playback lengths do not create extra generation options. People, pets and illustrated characters can guide the dancer, with movement adapted to the subject’s anatomy. Choose 480P, 720P or 1080P and review the displayed quote. Clear eyes, visible hair or markings and some body context help guide the result. Likeness, gestures, timing and audio may vary, so review the whole video before sharing."
  ],
  "aliases": [
    "La mujer del pelotero trend",
    "Mujer del pelotero baile",
    "La mujer del pelotero TikTok dance",
    "Pelotero dance"
  ],
  "sections": [
    {
      "heading": "How to Make a La Mujer del Pelotero AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Clear Photo",
          "paragraph": "Choose one sharp JPG, PNG or WEBP photo up to 5 MB. Keep the subject’s features visible and confirm you have permission to use it."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the 11-second 9:16 format. Review the Credits or One-Time Pass quote before starting."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Inspect the complete scene and subject continuity, then download through the existing account or guest-order flow."
        }
      ]
    },
    {
      "heading": "The Bat-Swing Gesture and Solo Dance",
      "paragraphs": [
        "The reference guides the arm swing, rolling hands, expressive gestures and small steps. The uploaded photo supplies the performer rather than keeping the source dancer.",
        "The result follows the supplied indoor routine. It does not add a bat prop or promise a different creator’s bathroom setting."
      ]
    },
    {
      "heading": "Photo Tips for Recognizable Results",
      "paragraphs": [
        "Use one intended subject per photo with even lighting and unobstructed features. A wider view supplies useful information about proportions, clothing or fur.",
        "Avoid heavy blur, strong filters and crowded group photos. AI movement and likeness can vary, so check the complete video before publishing."
      ]
    },
    {
      "heading": "Video Specifications and Pricing",
      "paragraphs": [
        "The configured 11-second 9:16 tier costs 73 / 183 / 513 Credits at 480P / 720P / 1080P. Display examples may have different playback lengths; the generator quote uses the configured reference tier.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without also spending Credits. Explore Dancing Dog Pool Party AI or Christmas Pajama Dance AI for more playful formats."
      ]
    }
  ],
  "faqHeading": "La Mujer del Pelotero AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "One clear photo of the main subject. No second photo or background upload is required."
    },
    {
      "question": "Do I need to learn the dance?",
      "answer": "No. The configured reference guides the choreography from one uploaded photo. You do not need to upload a dance recording."
    },
    {
      "question": "Does the original subject remain in the video?",
      "answer": "The prompt uses the uploaded subject’s own recognizable appearance rather than the original source identity. AI results can vary, so inspect the output."
    },
    {
      "question": "What format and resolutions can I choose?",
      "answer": "Generation uses the 11-second 9:16 tier at 480P, 720P or 1080P. The shows are previews rather than additional output-duration choices."
    },
    {
      "question": "How much does it cost?",
      "answer": "The costs are 73 / 183 / 513 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I buy without signing in?",
      "answer": "One-Time Pass supports guest checkout; Credits generation requires sign-in. Keep the same browser session for guest orders and save the downloaded result."
    },
    {
      "question": "Will the movements and sound match exactly?",
      "answer": "Exact gestures, sound and synchronization are not guaranteed. A definitively failed Credits task releases reserved Credits; One-Time Pass follows its separate recovery workflow. Review music rights before posting."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for this trend?",
      "answer": "FaceOnTrend provides a dedicated one-photo workflow, a visible example and clear resolution-based pricing. Preview the format and check the result to decide whether it fits your project."
    }
  ]
},
"misanthropy-meme-ai": {
  "heading": "What Is the Misanthropy Meme AI Trend?",
  "paragraphs": [
    "Misanthropy Meme AI turns one uploaded photo into a short anime-style reaction built around sideways glances and an unimpressed expression. Rather than filming a performance or drawing every frame, you choose the subject and let the reference guide the head turns, eye movement and pauses. The humor comes from a character looking around as if they have had enough social interaction for one day. On FaceOnTrend, the supplied examples use a clean light background and a drawn character, keeping attention on the eyes and small changes in expression.",
    "Upload one clear, authorized photo with unobstructed facial details. The prompt interprets your subject in a hand-drawn 2D style while preserving recognizable features instead of retaining the reference character’s identity. People, pets and illustrated subjects can guide the result, with expressions adapted to their own anatomy. The uploaded source measures approximately 7.57 seconds in a 3:4 frame; a padded 9:16 copy preserves the complete picture for generation. Pricing uses the eight-second tier at 480P, 720P or 1080P. The three examples are display previews, not separate versions. AI likeness, drawing style, timing and sound can vary, so review the completed animation before sharing."
  ],
  "aliases": [
    "Misanthropy is when",
    "Misanthropy animation meme",
    "Left-right side-eye meme",
    "World-weary anime reaction"
  ],
  "sections": [
    {
      "heading": "How to Make a Misanthropy Meme AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Clear Photo",
          "paragraph": "Choose a JPG, PNG or WEBP image up to 5 MB. Use one intended subject with visible eyes and an unobstructed face."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the eight-second 9:16 format. Confirm photo permissions and review the Credits or One-Time Pass quote."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Check the drawing, eye movement and subject continuity, then download through the existing account or guest-order flow."
        }
      ]
    },
    {
      "heading": "The Left-Right Side-Eye Reaction",
      "paragraphs": [
        "The uploaded reference guides the sideways glances, small turns and pauses. A simple background keeps attention on the character’s world-weary expression.",
        "Some versions of this trend use red backgrounds or exaggerated grins. This template follows the supplied light-background example rather than promising every variation of the meme."
      ]
    },
    {
      "heading": "Your Subject in a Hand-Drawn Anime Style",
      "paragraphs": [
        "The prompt asks for recognizable features from your photo interpreted as a 2D drawing. It does not automatically give every upload the source character’s black hair, red eyes, cat ears or outfit.",
        "Pets retain their own species, markings and anatomy. The model may stylize details, so choose a sharp photo and inspect the result for identity continuity."
      ]
    },
    {
      "heading": "Photo Tips for a Clear Reaction",
      "paragraphs": [
        "Use even lighting, visible eyes and one subject per photo. Avoid heavy blur, sunglasses or objects covering the face.",
        "A neutral expression gives the model room to animate the side-eye. Hair, glasses, fur and distinctive markings provide useful identity cues."
      ]
    },
    {
      "heading": "Video Specifications and Pricing",
      "paragraphs": [
        "The source is approximately 7.57 seconds. A padded 9:16 reference preserves the original 3:4 drawing; the eight-second tier costs 53 / 133 / 373 Credits at 480P / 720P / 1080P.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently of Credits. Explore Bicep Heart AI or Husband Emporium AI for other playful character-led formats."
      ]
    }
  ],
  "faqHeading": "Misanthropy Meme AI FAQ",
  "faqs": [
    {
      "question": "What is the Misanthropy Meme AI template?",
      "answer": "A one-photo anime-style reaction based on sideways glances and an unimpressed expression. The supplied reference guides movement and timing."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Upload one clear photo of a subject you are authorized to depict. No second photo or background upload is needed."
    },
    {
      "question": "Will I become the original anime character?",
      "answer": "The prompt uses your uploaded subject’s own recognizable features in a 2D style rather than retaining the source character’s identity or automatically copying its outfit."
    },
    {
      "question": "Does this version turn the background red?",
      "answer": "The supplied examples use a light background. The template follows those examples and does not promise a red-background variation."
    },
    {
      "question": "Can I use a pet photo?",
      "answer": "Yes, with appropriate rights and permissions. The prompt preserves the animal’s species and recognizable features while adapting the reaction to its anatomy."
    },
    {
      "question": "What is the length and price?",
      "answer": "Pricing uses the eight-second 9:16 tier: 53 / 133 / 373 Credits at 480P / 720P / 1080P. The reference measures about 7.57 seconds. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases reserved Credits through the existing failure flow. One-Time Pass uses its separate recovery workflow. Exact likeness, animation and audio are not guaranteed."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for the Misanthropy meme?",
      "answer": "FaceOnTrend offers a dedicated one-photo workflow, three visible examples and clear resolution-based quotes. It suits creators who want this reaction without drawing and animating every frame themselves."
    }
  ]
},
"gangstas-paradise-ai": {
  "heading": "What Is the Gangsta's Paradise AI Trend?",
  "paragraphs": [
    "Gangsta's Paradise AI turns one or two uploaded photos into a character-led rap and singing performance that builds toward a choir finale. One photo creates a solo lead. With two photos, the performers can sing together or alternate short phrases while keeping their own recognizable appearances. Instead of locking every result to a science-fiction hangar or a particular source cast, FaceOnTrend prompts a new setting inspired by the clothing, surroundings and character cues visible in your uploads. The reference guides movement and musical pacing rather than defining who must appear in the scene.",
    "Around the twenty-four-second mark, the prompt requests a newly generated choir whose styling belongs in the uploaded subjects’ world. A chemistry-themed cast, for example, can inspire supporting singers in protective coveralls instead of unrelated soldiers. Those singers are fictional extras, not copies of the uploaded leads or people from the reference. Add one clear lead photo and an optional second performer, then choose 480P, 720P or 1080P. The approximately thirty-second source is adapted to 16:9 without cropping its original frame. Check the displayed quote and review the completed performance: likeness, scene interpretation, choir timing and sound can vary."
  ],
  "aliases": [
    "Gangsta's Paradise AI",
    "Gangstas Paradise AI",
    "Gangsta's Paradise choir meme",
    "Rap duo and choir AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Gangsta's Paradise AI Video",
      "subsections": [
        {
          "heading": "1. Upload One or Two Performers",
          "paragraph": "Add one clear JPG, PNG or WEBP photo up to 5 MB, plus an optional second photo. Clothing and surroundings help guide the new setting."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the 30-second 16:9 format. Review the Credits or One-Time Pass option and confirm photo permissions."
        },
        {
          "heading": "3. Review the Leads and Choir",
          "paragraph": "Check identity continuity, the scene and the choir finale before downloading through the existing account or guest-order workflow."
        }
      ]
    },
    {
      "heading": "Solo, Duet or Alternating Phrases",
      "paragraphs": [
        "Image 1 defines the primary performer. An optional Image 2 defines a distinct second performer, who can join the lead or alternate phrases. There is no separate singing-mode selector.",
        "With only one photo, the prompt keeps a single uploaded lead and does not bring back a second person from the source video. The choir remains a separate fictional supporting ensemble."
      ]
    },
    {
      "heading": "A Setting Inspired by Your Uploaded Photos",
      "paragraphs": [
        "Visible clothes, props and surroundings guide the generated environment. Two different photos are interpreted as cues for one coherent scene, not as a requirement to preserve the reference background.",
        "The prompt excludes source characters from all roles. It does not assign every upload to the same hangar, street or crowd. Background interpretation can vary when the photos contain little context."
      ]
    },
    {
      "heading": "The Choir Finale Around 24 Seconds",
      "paragraphs": [
        "The prompt requests a choir section near 00:24, with supporting singers whose wardrobe and staging fit the leads. Protective clothing is one possible choice for a chemistry-themed cast.",
        "Choir members are new fictional extras. The uploaded subjects remain the leads instead of being duplicated across the ensemble. Exact timing, synchronization and individual details may vary."
      ]
    },
    {
      "heading": "Video Specifications and Credits",
      "paragraphs": [
        "The reference measures approximately 29.84 seconds. The original 4:3 frame is preserved within a padded 16:9 reference; the 30-second tier costs 200 / 500 / 1400 Credits at 480P / 720P / 1080P.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently of Credits. Explore Tiny Desk AI or JME AI Video for more music-led performances."
      ]
    }
  ],
  "faqHeading": "Gangsta's Paradise AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "One photo is required and a second performer is optional. Use separate, clear photos of subjects you are authorized to depict."
    },
    {
      "question": "Can both people sing?",
      "answer": "With two photos, the prompt allows the two uploaded performers to sing together or alternate phrases. There is no separate mode selector, and exact delivery can vary."
    },
    {
      "question": "Where does the scene come from?",
      "answer": "The prompt builds a new setting using visible clothing, surroundings and character-context cues in your uploaded photos. The reference guides pacing and movement rather than a fixed setting."
    },
    {
      "question": "When does the choir appear?",
      "answer": "The prompt requests a choir section beginning around 24 seconds in the approximately 30-second video. This is an AI direction rather than a frame-accurate edit guarantee."
    },
    {
      "question": "Who sings in the choir?",
      "answer": "New fictional supporting singers with outfits and staging suited to the uploaded cast. A chemistry-themed cast can inspire a choir in protective coveralls. The source cast should not appear."
    },
    {
      "question": "What is the price and output format?",
      "answer": "The 30-second 16:9 format costs 200 / 500 / 1400 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Will it reproduce the exact original song?",
      "answer": "Exact audio, lyrics, voices and synchronization are not guaranteed. Review the finished sound and any music rights before posting. A definitively failed Credits task releases reserved Credits; One-Time Pass uses its separate recovery workflow."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for this performance?",
      "answer": "FaceOnTrend combines one- or two-photo casting, a photo-inspired environment and a themed choir instruction in one workflow. Preview the examples and check the result to decide whether it fits your project."
    }
  ]
},
"husband-emporium-ai": {
  "heading": "What Is the Husband Emporium AI Trend?",
  "paragraphs": [
    "Husband Emporium AI stages a playful commercial inside a pastel-colored store where different husband characters stand on display. A shopper in a red dress meets a salesman, a gym enthusiast flexes, a fisherman holds his catch and other display characters make their own comic impressions. Pink walls, turquoise columns and gold pedestals give the sequence its theatrical retro-ad look. FaceOnTrend lets you cast each role separately instead of assigning one uploaded face to every display. You can choose the shopper, the muscular man in red, the fisherman, the leather-jacket man, the man in white or the salesman.",
    "Every photo position is optional, but you must upload at least one photo before generating. Fill any combination of the six positions; an empty role becomes a new fictional AI character rather than retaining a person from the reference. A photo placed only in the salesman position stays assigned to the salesman, even if all earlier positions are empty. The supplied video measures approximately 22.4 seconds in a 16:9 frame and uses the 22-second pricing tier. Select 480P, 720P or 1080P and check the quote. AI likeness, props, dialogue and timing may vary, so review the complete scene before sharing."
  ],
  "aliases": [
    "Husband Emporium AI",
    "Husband store AI",
    "Retro husband shop meme",
    "Husband Emporium commercial"
  ],
  "sections": [
    {
      "heading": "How to Make a Husband Emporium AI Video",
      "subsections": [
        {
          "heading": "1. Choose Your Roles",
          "paragraph": "Upload 1–6 clear JPG, PNG or WEBP photos, up to 5 MB each, in the labeled positions. No individual position is mandatory."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the 22-second 16:9 format. Confirm photo permissions and review the Credits or One-Time Pass quote."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Check the cast, props and role continuity, then download through your existing account or guest-order workflow."
        }
      ]
    },
    {
      "heading": "Six Optional Roles in Your Retro Store",
      "paragraphs": [
        "Position 1: Shopper in red — the woman in the red dress.",
        "Position 2: Gym Edition — the muscular man in the red tank top.",
        "Position 3: Fisherman — the man holding the fish.",
        "Position 4: Leather-jacket man — the man in the leather jacket.",
        "Position 5: Man in white — the man in the white suit.",
        "Position 6: Salesman — the male store attendant."
      ]
    },
    {
      "heading": "What Happens to Empty Positions?",
      "paragraphs": [
        "The remaining characters are generated as new fictional AI people. Their original reference identities should not appear, and an uploaded subject should not be copied into every display.",
        "Each photo stays bound to its selected role across cuts. You can upload only the fisherman, only the salesman or any other combination without filling earlier positions."
      ]
    },
    {
      "heading": "Photo Tips for the Husband Emporium",
      "paragraphs": [
        "Use one clear intended subject per photo. Even lighting and visible hair, facial details and body context help preserve appearance while the costumes follow the scene.",
        "Avoid blur and covered features. Check the generated fish, hands, display poses and any disappearance effect before publishing."
      ]
    },
    {
      "heading": "Video Specifications and Pricing",
      "paragraphs": [
        "The supplied show and reference measure approximately 22.4 seconds in 16:9. The 22-second tier costs 147 / 367 / 1027 Credits at 480P / 720P / 1080P.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently of Credits. Explore Careless Whisper Car AI or First Time in a Fancy Cafe AI for more comedy formats."
      ]
    }
  ],
  "faqHeading": "Husband Emporium AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "Upload at least one and up to six photos. Every individual role is optional."
    },
    {
      "question": "Can I upload only the salesman?",
      "answer": "Yes. Put the photo in position 6. It remains the salesman, even if positions 1–5 are empty."
    },
    {
      "question": "Who appears in unfilled positions?",
      "answer": "New fictional AI characters fill the roles. The prompt instructs the model not to retain the original reference people."
    },
    {
      "question": "Does one photo become every husband?",
      "answer": "No. Each uploaded photo belongs only to its selected position. Fill several positions if you want to define several characters."
    },
    {
      "question": "What is the duration, format and price?",
      "answer": "The source is approximately 22.4 seconds in 16:9, billed using the 22-second tier: 147 / 367 / 1027 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Will the original dialogue be exact?",
      "answer": "Audio is enabled, but exact voices, music, wording and timing are not guaranteed. Review the result and relevant rights before posting."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases reserved Credits through the existing failure flow. One-Time Pass follows its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for Husband Emporium?",
      "answer": "FaceOnTrend offers six independent role positions, a visible example and clear resolution-based pricing, so you can choose the cast without editing the scene yourself. Review the finished AI result for likeness and continuity."
    }
  ]
},
"hey-boo-come-slide-with-me-ai": {
  "heading": "What Is the Hey Boo Come Slide With Me AI Trend?",
  "paragraphs": [
    "Hey Boo Come Slide With Me AI brings two chosen subjects into a coordinated ballroom line dance. The foreground pair holds hands, steps sideways, moves back and slides together while a line of dancers follows behind them. A polished floor, warm chandeliers and denim-inspired styling give the scene its party atmosphere. On FaceOnTrend, two uploaded photos define the lead dancers: Image 1 is the left role and Image 2 is the right role in the opening frame. You can use authorized photos of people or pets without filming a routine or preparing a ballroom yourself.",
    "The reference guides the movement order, camera progression and crowd formation, while the prompt keeps the two uploaded identities distinct through close and wide views. Supporting dancers are fictional AI extras rather than copies of your leads. Upload two separate, clear photos with visible features and useful body context. The supplied show and reference measure approximately 28.05 seconds in vertical 9:16; the generator uses the 28-second tier. Choose 480P, 720P or 1080P and review the quote before submitting. Likeness, paws, hand contact, clothing, motion and audio may vary, so check the finished result before downloading and sharing."
  ],
  "aliases": [
    "Hey Boo Slide",
    "Boo Slide AI",
    "Diamonds and Denim dance",
    "Couple ballroom slide"
  ],
  "sections": [
    {
      "heading": "How to Make a Hey Boo Come Slide With Me AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Two Dancers",
          "paragraph": "Add two separate JPG, PNG or WEBP photos up to 5 MB each. Image 1 is the left dancer and Image 2 the right dancer in the opening frame. Both are required."
        },
        {
          "heading": "2. Choose Resolution and Generate",
          "paragraph": "Select 480P, 720P or 1080P for the 28-second 9:16 dance. Review the Credits or One-Time Pass option and confirm permissions before generating."
        },
        {
          "heading": "3. Review and Download",
          "paragraph": "Check both identities, hand or paw contact and the full dance sequence. Download through your existing account or guest-order workflow."
        }
      ]
    },
    {
      "heading": "Two Photos, Two Distinct Ballroom Roles",
      "paragraphs": [
        "The left and right assignments follow the opening frame. The prompt keeps each uploaded subject recognizable across the medium shots and wide ballroom views rather than merging the pair.",
        "People and pets can guide the two lead roles. Coordinated denim-inspired outfits and upright steps are adapted to the subjects’ anatomy. No separate pet mode or outfit selector is required."
      ]
    },
    {
      "heading": "What Happens in the Hey Boo Slide Video?",
      "paragraphs": [
        "The pair moves hand in hand through side steps, backward steps and smooth slides. Warm ballroom lighting and the background line of dancers give the routine a shared party feel.",
        "The uploaded reference guides the sequence and camera progression. Background dancers are new fictional AI extras; the two foreground roles belong to your uploaded subjects."
      ]
    },
    {
      "heading": "What Photos Work Best for the Couple Dance?",
      "paragraphs": [
        "Use one intended subject per photo, with clear facial details, even lighting and some body context. For pets, keep the ears, muzzle, fur markings and paws visible where possible.",
        "Avoid heavy blur, covered faces or several competing subjects in one image. Full-body context helps with proportions and movement, but you do not need to photograph the subjects dancing together."
      ]
    },
    {
      "heading": "Video Length, Resolution and Pricing",
      "paragraphs": [
        "The supplied videos are approximately 28.05 seconds in portrait 9:16. The shared 28-second tier costs 187 Credits at 480P, 467 Credits at 720P or 1307 Credits at 1080P.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without also deducting Credits. For other partner routines, explore Jisoo Addicted Dance AI or Christmas Pajama Dance AI."
      ]
    }
  ],
  "faqHeading": "Hey Boo Come Slide With Me AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "Two photos are required. Image 1 defines the left foreground dancer and Image 2 the right foreground dancer in the opening frame."
    },
    {
      "question": "Can I use two pets instead of people?",
      "answer": "Yes. The prompt preserves each uploaded subject’s species and recognizable features, adapting upright steps and hand or paw contact to their anatomy. AI results can vary."
    },
    {
      "question": "Is there a solo option?",
      "answer": "This template uses two required lead photos. It does not currently provide a separate solo version."
    },
    {
      "question": "How long is the video?",
      "answer": "The reference measures approximately 28.05 seconds in 9:16. Pricing uses the 28-second tier, with 480P, 720P and 1080P available."
    },
    {
      "question": "How much does the dance cost?",
      "answer": "The cost is 187 / 467 / 1307 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass instead covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Will I get the exact dance and original song?",
      "answer": "The reference guides movement and timing, but the output and audio can vary. The template does not guarantee an exact original-song recording or grant music rights."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass follows its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for the Hey Boo Slide?",
      "answer": "FaceOnTrend offers a dedicated two-photo workflow, a visible example, clear role labels and resolution-based pricing. Choose it when you want to create this ballroom routine without editing a dance video yourself; review the AI result before sharing."
    }
  ]
},
"celebrity-red-carpet-ai": {
  "heading": "What Is the Celebrity Red Carpet AI Trend?",
  "paragraphs": [
    "Celebrity Red Carpet AI turns one photo into a glamorous arrival outside a nighttime premiere. A car door opens, your chosen subject steps onto the carpet and camera flashes light up the crowd. Fans behind the barriers hold printed portraits of the arriving star, so the scene feels like a personal celebrity moment. On FaceOnTrend, that star can be a person or a pet. The uploaded photo guides the lead identity while the reference supplies the entrance, movement, setting and camera progression. You do not need to film a real event, arrange an audience or dress your pet for a photo shoot.",
    "The important detail is consistency: the subject leaving the car and the portraits held by fans should depict the same person or animal. The prompt explicitly requests matching faces, species and recognizable features in foreground prints and background pictures. Supporting spectators and security remain fictional extras rather than more copies of your subject. Upload one clear, authorized photo, choose 480P, 720P or 1080P and check the displayed quote. The supplied video is approximately ten seconds in vertical 9:16. AI likeness, printed portraits, clothing and hands can vary, so review the finished video before sharing it."
  ],
  "aliases": [
    "Celebrity red carpet AI",
    "AI red carpet entrance",
    "Pet celebrity red carpet",
    "Dog red carpet AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Celebrity Red Carpet AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Star",
          "paragraph": "Add one clear JPG, PNG or WEBP photo up to 5 MB. Choose a person or pet you are authorized to depict, with visible facial features and some body context."
        },
        {
          "heading": "2. Select Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the ten-second 9:16 scene. Review the Credits quote or One-Time Pass option and confirm the photo permissions."
        },
        {
          "heading": "3. Check the Portraits and Download",
          "paragraph": "Review the car entrance, lead identity and fan-held pictures throughout the result. Download through the existing account or guest-order flow."
        }
      ]
    },
    {
      "heading": "One Star, Matching Fan Portraits",
      "paragraphs": [
        "The generation prompt assigns your uploaded subject to the star exiting the vehicle. Every fan-held portrait is instructed to depict that same subject, including close-up prints near the camera.",
        "A dog upload should produce that dog in the arrival and printed portraits; a person upload should produce that person instead. The original reference animal should not remain in the portraits. Printed-image accuracy is requested rather than guaranteed, so inspect small background pictures as well as the lead."
      ]
    },
    {
      "heading": "A Red-Carpet Entrance for People and Pets",
      "paragraphs": [
        "Use your own portrait, an authorized friend’s photo or a clear pet photo. The prompt preserves the subject’s own species and recognizable features while adapting formal clothing and movement to the scene.",
        "Photographers, fans and security are fictional supporting characters. No separate crowd photos, outfit selector or background upload are required."
      ]
    },
    {
      "heading": "What Photos Work Best?",
      "paragraphs": [
        "Choose even lighting, sharp details and unobstructed eyes. Wider photos give the model more information about build, fur and proportions than tightly cropped faces.",
        "Avoid multiple competing subjects, strong filters and heavy blur. For pets, make the ears, muzzle and markings easy to see. Review AI-generated hands, paws and accessories before publishing."
      ]
    },
    {
      "heading": "Video Specifications and Pricing",
      "paragraphs": [
        "The supplied show and reference measure approximately 10.05 seconds in 9:16. The ten-second pricing tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without also deducting Credits. Explore Flamingo Float AI or Dancing Dog Pool Party AI for other playful scenes."
      ]
    }
  ],
  "faqHeading": "Celebrity Red Carpet AI FAQ",
  "faqs": [
    {
      "question": "Can I use a person or a pet?",
      "answer": "Yes. Upload one clear photo of your chosen person or pet. That subject is assigned to the star leaving the car."
    },
    {
      "question": "Will the fans hold pictures of my uploaded subject?",
      "answer": "The prompt explicitly requests the same uploaded subject in every printed fan portrait, with matching face, species and features. AI can still make mistakes in small pictures, so check the result."
    },
    {
      "question": "Do I need to upload photos of the crowd?",
      "answer": "No. Fans, photographers and security are fictional AI extras. One photo defines the arriving star."
    },
    {
      "question": "How long is the video?",
      "answer": "The reference is approximately 10.05 seconds in vertical 9:16. Pricing uses the ten-second tier, with 480P, 720P and 1080P available."
    },
    {
      "question": "How much does it cost?",
      "answer": "Choose 67 / 167 / 467 Credits at 480P / 720P / 1080P, or a $9.99 One-Time Pass for one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I buy without an account?",
      "answer": "Guest checkout is available for One-Time Pass. Credits generation requires sign-in. Keep the same browser session for guest orders."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass follows its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is FaceOnTrend a good AI template generator for red-carpet videos?",
      "answer": "FaceOnTrend provides a dedicated one-photo workflow, a visible example and resolution-based quotes. It specifically prompts matching fan portraits for your chosen person or pet; review the result because AI likeness and detail can vary."
    }
  ]
},
"dancing-dog-pool-party-ai": {
  "heading": "What Is the Dancing Dog Pool Party AI Trend?",
  "paragraphs": [
    "Dancing Dog Pool Party AI turns one pet photo into a playful nighttime dance beside a glowing backyard pool. The main pet approaches the camera, performs upright steps and paw gestures, turns toward the water and continues the routine while two puppies watch nearby. Pink goggles, floaties and a coordinated pool-party outfit give the scene its comic holiday-at-the-pool look. On FaceOnTrend, your uploaded photo defines the lead pet while the reference supplies the setting, camera movement and performance timing. You do not need a real pool, swim accessories or a recording of your pet dancing.",
    "Choose one clear, authorized photo with visible facial features, fur or markings and some body context. The supplied show and reference both measure approximately 13.4 seconds in a portrait 9:16 frame, and pricing uses the thirteen-second tier. Select 480P, 720P or 1080P and review the quote before submitting. The background puppies and party guests are fictional AI extras rather than additional uploaded subjects. AI likeness, paws, accessories, motion and sound can vary, so watch the complete result before downloading or sharing. A sharp photo helps the model keep your pet recognizable as it turns and changes pose."
  ],
  "aliases": [
    "Dog Pool Party AI",
    "Dancing dog pool party",
    "Pet pool-party dance AI",
    "Pink goggles dog dance"
  ],
  "sections": [
    {
      "heading": "How to Make a Dancing Dog Pool Party AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Pet Photo",
          "paragraph": "Choose one clear JPG, PNG or WEBP photo up to 5 MB. Show one intended pet with unobstructed features, even lighting and some body context where possible."
        },
        {
          "heading": "2. Select Resolution and Check the Quote",
          "paragraph": "The template uses a 13-second pricing tier in 9:16. Select 480P, 720P or 1080P, review the Credits or One-Time Pass option and confirm the photo permissions."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "The reference guides the poolside routine and the prompt requests pink accessories for your pet. Inspect the complete result, then download through the existing account or guest-order workflow."
        }
      ]
    },
    {
      "heading": "Your Pet Leads the Pool Party",
      "paragraphs": [
        "The uploaded photo guides the main dancer’s recognizable breed, species, face, ears, fur and markings. The model is instructed not to inherit the reference pug’s identity or turn another animal into an unrelated human.",
        "The watching puppies and guests are newly generated background extras. They do not require additional photo uploads, and the lead pet should not be duplicated into those background roles."
      ]
    },
    {
      "heading": "Pink Accessories and a Nighttime Poolside Routine",
      "paragraphs": [
        "The generation prompt requests pink goggles, floaties and a pool-party outfit adapted to the pet’s anatomy. Those accessories do not need to appear in the uploaded photo.",
        "The reference supplies the approach to the camera, steps, paw gestures, turn and dance timing. The pool, lights and background remain part of the scene; no separate background upload or filming setup is required."
      ]
    },
    {
      "heading": "What Pet Photos Work Best?",
      "paragraphs": [
        "Use daylight or bright indoor lighting so the face, eyes, ears and markings remain clear. A wider or full-body view gives more information about build, fur and proportions than a face-only crop.",
        "Avoid heavy blur, stickers over important features or several animals competing for attention in one image. Dogs, cats and other pets can guide the main subject, but movement and accessories may vary with their anatomy."
      ]
    },
    {
      "heading": "Video Length, Resolution and Pricing",
      "paragraphs": [
        "The source media measures approximately 13.4 seconds. The shared 13-second tier costs 87 Credits at 480P, 217 Credits at 720P or 607 Credits at 1080P. The exact selected quote appears before generation.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration with no template restrictions. It does not also deduct Credits. For more playful animal-friendly formats, explore Christmas Pajama Dance AI, Flamingo Float AI or Fish Cutting Meme AI."
      ]
    }
  ],
  "faqHeading": "Dancing Dog Pool Party AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "Upload one photo of the main pet. The watching puppies and guests are fictional AI extras; no separate background photos are required."
    },
    {
      "question": "Does it work with cats or other pets?",
      "answer": "The prompt preserves the uploaded animal’s own species and recognizable features. Cats and other pets can guide the lead, with movements and accessories adapted to their anatomy. Results can vary."
    },
    {
      "question": "Does my pet need to wear goggles or floaties in the photo?",
      "answer": "No. The prompt requests pink goggles, floaties and a pool-party outfit. Use a clear photo of your pet; generated accessory shape and fit can vary."
    },
    {
      "question": "How long is the video and what is its format?",
      "answer": "The source is approximately 13.4 seconds in vertical 9:16. Pricing uses the 13-second tier, with 480P, 720P and 1080P options."
    },
    {
      "question": "How much does it cost?",
      "answer": "The costs are 87 / 217 / 607 Credits at 480P / 720P / 1080P. Alternatively, the $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I buy one video without signing in?",
      "answer": "The available One-Time Pass supports guest checkout. Credits generation requires sign-in. Keep the same browser session for guest orders and save the completed video locally."
    },
    {
      "question": "Will the dance and audio match the reference exactly?",
      "answer": "No exact match is guaranteed. The reference guides the scene and timing, but likeness, paws, accessories, background extras, motion and audio can vary. Review the finished file and any music rights before publishing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
"christmas-pajama-dance-ai": {
  "heading": "What Is the Christmas Pajama Dance AI Trend?",
  "paragraphs": [
    "Christmas Pajama Dance AI brings two uploaded subjects into a cheerful holiday routine in matching festive pajamas. If you are looking for a Christmas Couple Dance AI video, this format lets you cast yourself and a partner in the same coordinated performance. The dancers perform side by side, with coordinated steps, knee lifts and arm gestures framed by a bright home and Christmas decorations. On FaceOnTrend, your first photo identifies the dancer on the viewer’s left and your second photo identifies the dancer on the right. The reference guides the movement and timing, while your photos guide the cast’s recognizable appearance. You do not need to own matching sleepwear, decorate a room or film the choreography before starting.",
    "Upload two separate, clear photos of subjects you are authorized to depict. Both dancer positions are required. Full-body or wider photos can give the model useful context for the legs, posture and pajama fit; tightly cropped faces leave more of that appearance to inference. The supplied reference is fifteen seconds long in a vertical 9:16 frame. Choose 480P, 720P or 1080P and review the quote before generating. Three show videos demonstrate the format with different subjects, but they are previews rather than separate generation versions. AI likeness, clothing, hands, feet and sound can vary, so review the complete result before sharing."
  ],
  "aliases": [
    "Christmas pajama dance",
    "Christmas Couple Dance AI",
    "Holiday pajama dance AI",
    "Deck the Halls dance AI",
    "Matching Christmas pajamas AI video"
  ],
  "sections": [
    {
      "heading": "How to Make a Christmas Pajama Dance AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Two Dancers",
          "paragraph": "Add a clear JPG, PNG or WEBP photo for each role, up to 5 MB each. Image 1 is the left dancer and Image 2 the right dancer, based on the opening frame. Both are required."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "Select 480P, 720P or 1080P for the configured 15-second portrait video. Review the Credits quote or One-Time Pass option, then complete the photo authorization checks."
        },
        {
          "heading": "3. Generate Your Holiday Dance",
          "paragraph": "The prompt asks the model to dress both subjects in coordinated festive pajamas and follow the reference routine. Once the result is ready, inspect both dancers and download through the account or guest-order workflow."
        }
      ]
    },
    {
      "heading": "Matching Pajamas Without a Matching Photoshoot",
      "paragraphs": [
        "Your two photos do not need to be taken together, and the subjects do not need to be wearing matching pajamas. The generation prompt requests coordinated holiday sleepwear with light fabric and red-and-green details.",
        "The uploaded photos still guide recognizable faces or features, hairstyles, body proportions and visual style. AI clothing and likeness may vary, so inspect the pajamas and both subjects throughout the clip."
      ]
    },
    {
      "heading": "Two Dancers, One Coordinated Routine",
      "paragraphs": [
        "The left and right assignments stay attached to the same subjects through the steps, knee lifts and arm movements. The model is instructed not to duplicate a dancer or add extra performers.",
        "People, pets, animals or illustrated characters can guide the pair. Non-human subjects should retain their own species and anatomy, with gestures and pajamas adapted to their bodies rather than becoming unrelated humans."
      ]
    },
    {
      "heading": "What Photos Work Best for the Holiday Dance?",
      "paragraphs": [
        "Use sharp images with one intended subject per photo, even lighting and unobstructed features. Full-body or wider framing is helpful for the choreography and outfit fit. Avoid heavy blur or objects hiding important features.",
        "The scene and choreography already come from the configured reference. You do not need a separate background upload, a Christmas-tree photo or your own dance recording. Review all photo permissions before submitting."
      ]
    },
    {
      "heading": "Watch Three Christmas Pajama Dance Examples",
      "paragraphs": [
        "The homepage uses show1. This page presents all three examples in equal-sized cards so you can compare the routine with different appearances.",
        "Show1 and show2 are 15 seconds; show3 is approximately 15.37 seconds. Those are display runtimes. New generations use the configured 15-second, 9:16 reference tier."
      ]
    },
    {
      "heading": "Christmas Pajama Dance Output and Pricing",
      "paragraphs": [
        "The 15-second tier costs 100 Credits at 480P, 250 Credits at 720P or 700 Credits at 1080P. The selected quote is displayed before generation and uses the shared account wallet.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration with no template restrictions. It does not also spend Credits. For more partner formats, explore Dito Ang Tingin AI or Jisoo Addicted Dance AI."
      ]
    }
  ],
  "faqHeading": "Christmas Pajama Dance AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "Two photos are required. The first defines the left dancer and the second the right dancer, based on the opening frame. This template does not offer a solo mode."
    },
    {
      "question": "Do we need to wear matching pajamas in the photos?",
      "answer": "No. The prompt asks the AI to add matching festive pajamas. Clear photos with visible body context help, but clothing appearance and fit can vary."
    },
    {
      "question": "Can I use photos of pets or characters?",
      "answer": "Yes, with appropriate rights and permissions. The prompt preserves each subject’s own species and anatomy, adapting the dance gestures and pajamas naturally."
    },
    {
      "question": "How long is the video and what resolutions are available?",
      "answer": "Generation uses a 15-second, 9:16 reference. Choose 480P, 720P or 1080P. The longer third show is a display example, not another output-duration option."
    },
    {
      "question": "How much does Christmas Pajama Dance AI cost?",
      "answer": "The costs are 100 / 250 / 700 Credits at 480P / 720P / 1080P. Alternatively, a $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I generate without an account?",
      "answer": "The available One-Time Pass supports guest checkout. Credits generation requires sign-in. Keep the same browser session for guest orders and save your downloaded result."
    },
    {
      "question": "Will the dance and song exactly match the reference?",
      "answer": "Exact choreography, audio and timing are not guaranteed. The reference guides the performance, but AI results can vary. Review both dancers, clothing, motion and sound before publishing, and check any third-party music rights."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
"drake-hotline-bling-ai": {
  "heading": "What Is the Drake Hotline Bling AI Video Template?",
  "paragraphs": [
    "Drake Hotline Bling AI brings two uploaded subjects into a light-box dance sequence built around expressive gestures, poses and changing room colors. The reference alternates between an opening performer and a second featured character rather than showing a continuous duet. On FaceOnTrend, you assign your first photo to Main position and your second photo to Supporting position. The selected subjects keep those roles through the camera cuts, while the reference supplies the dance movement, room geometry and timing. You do not need to film a routine, arrange a glowing studio or write a generation prompt.",
    "Upload two separate, authorized photos with clear features and some clothing or body context. Both positions are required. The configured reference measures approximately 18.04 seconds in a 16:9 frame, so generation uses the eighteen-second tier. Choose 480P, 720P or 1080P and review the displayed cost before starting. Three example videos show different subjects and framing, but they are previews of the format rather than selectable generation versions. Your photos should guide the cast’s appearance instead of inheriting the reference characters. AI likeness, hands, dance motion and audio can vary, so review the complete result before downloading or posting."
  ],
  "aliases": [
    "Hotline Bling AI dance",
    "Drake dance AI video",
    "Hotline Bling light-box dance",
    "Hotline Bling two-photo AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Hotline Bling AI Video",
      "subsections": [
        {
          "heading": "1. Upload Main and Supporting Photos",
          "paragraph": "Choose two clear JPG, PNG or WEBP photos up to 5 MB each. Main position identifies the opening performer; Supporting position identifies the alternate performer in the other dance shots."
        },
        {
          "heading": "2. Select Resolution and Review the Quote",
          "paragraph": "The configured scene uses the 18-second, 16:9 tier. Choose 480P, 720P or 1080P and review the Credits or One-Time Pass option before confirming photo permissions."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Watch both subjects through the cuts and changing room colors. Check the expressions, hands, movements and audio before downloading. Processing time depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "Two Positions, Consistent Roles",
      "paragraphs": [
        "Main position follows the opening performer and the shots where that role returns. Supporting position follows the alternate character’s shots. The prompt keeps this assignment through the entire reference sequence.",
        "The template does not force both subjects to appear together in every shot. It follows the reference’s alternating composition and asks the model to preserve each uploaded subject’s own features, clothing or markings and visual style."
      ]
    },
    {
      "heading": "Dance Through the Changing Light-Box Rooms",
      "paragraphs": [
        "The reference supplies the geometric room, colored lighting, gestures, steps and edit rhythm. Your photos identify the cast, so no matching studio, background photo or manual choreography recording is required.",
        "An uploaded person stays human, while pets, animals or illustrated characters retain their own species and anatomy with adapted movement. The model is instructed not to inherit the source cartoon identities or add duplicate performers."
      ]
    },
    {
      "heading": "Watch Three Hotline Bling Examples",
      "paragraphs": [
        "The homepage card uses show1. The detail page displays all three examples in equal-sized cards so you can compare different appearances and camera compositions.",
        "Show1 measures approximately 18.07 seconds, show2 18.04 seconds and show3 17.88 seconds. These previews have different framing; a new generation follows the configured 18-second, 16:9 reference."
      ]
    },
    {
      "heading": "Hotline Bling AI Output and Pricing",
      "paragraphs": [
        "The 18-second tier costs 120 Credits at 480P, 300 Credits at 720P or 840 Credits at 1080P. The displayed quote and server charge use the shared pricing configuration.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration with no template restrictions. It does not also spend Credits. For more dance formats, explore No Scrubs AI, Jisoo Addicted Dance AI or Dito Ang Tingin AI."
      ]
    }
  ],
  "faqHeading": "Drake Hotline Bling AI FAQ",
  "faqs": [
    {
      "question": "How many photos are required?",
      "answer": "Two photos are required. Use the first for Main position and the second for Supporting position. Upload one intended subject per photo."
    },
    {
      "question": "Which reference character does each position follow?",
      "answer": "Main position follows the opening performer and their returning shots. Supporting position follows the alternate performer in the intervening shots. The prompt retains those roles across the cuts."
    },
    {
      "question": "Will both subjects appear together in every shot?",
      "answer": "No. The template follows the reference’s alternating dance shots rather than forcing a duet into every frame."
    },
    {
      "question": "What output settings are available?",
      "answer": "The configured reference is approximately 18.04 seconds in 16:9. Generation uses an 18-second tier with 480P, 720P or 1080P output."
    },
    {
      "question": "How much does it cost?",
      "answer": "An 18-second generation costs 120 / 300 / 840 Credits at 480P / 720P / 1080P. Alternatively, a $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I generate without an account?",
      "answer": "The available One-Time Pass supports guest checkout. Credits generation requires sign-in. Keep the same browser session to access guest orders and save the completed video locally."
    },
    {
      "question": "Is this an official Drake video or a guaranteed exact copy?",
      "answer": "No. This is an independent AI-generated format, not an official artist production. Likeness, gestures, lighting and sound can vary. Use authorized photos and check any third-party music or likeness rights before publishing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
"no-scrubs-ai": {
  "heading": "What Is the No Scrubs AI Video Trend?",
  "paragraphs": [
    "No Scrubs AI turns three uploaded subjects into a coordinated performance on a futuristic silver set. The format combines trio choreography with solo close-ups, expressive finger gestures, entrances and changing camera angles. FaceOnTrend uses your photos to define the performers rather than asking you to film the routine. Assign one subject to Center, one to Left and one to Right, then let the configured reference guide the movement and scene timing. Those positions refer to the viewer’s perspective in the group shots and remain attached to the same subjects when the camera cuts closer.",
    "Upload three separate, clear photos with visible clothing and body context where possible. All three roles are required. The supplied reference is approximately 21.9 seconds long, so the generator uses a twenty-two-second tier rather than the shorter options offered elsewhere. Choose 480P, 720P or 1080P and review the displayed quote before starting. Three show videos let you compare example subjects and gestures; they are previews rather than alternative generation versions. AI likeness, hands, choreography and sound can vary, so watch the full result before downloading or sharing."
  ],
  "aliases": [
    "No Scrubs trio AI",
    "No Scrubs silver set AI video",
    "No Scrubs dance AI",
    "TLC-inspired No Scrubs AI video"
  ],
  "sections": [
    {
      "heading": "How to Make a No Scrubs AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Three Performers",
          "paragraph": "Add one photo for Center, one for Left and one for Right. Use authorized JPG, PNG or WEBP images up to 5 MB each, with unobstructed features and some visible body context."
        },
        {
          "heading": "2. Choose Your Resolution",
          "paragraph": "Select 480P, 720P or 1080P for the configured 22-second routine. Review the Credits quote or One-Time Pass option and complete the photo authorization checks."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Check the trio, close-ups and transitions in the finished result. Download through the existing account or guest-order workflow. Processing time depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "Center, Left and Right Stay With Your Cast",
      "paragraphs": [
        "Center is the lead in the trio formation. Left and Right refer to the positions seen by the viewer in the group shots, not the subjects’ own left and right. The prompt keeps those assignments through solo shots and camera changes.",
        "Each subject should retain their uploaded appearance and clothing or markings. The model is instructed not to inherit the source performers’ identities, team uniforms or logos. Non-human characters keep their own anatomy with adapted gestures."
      ]
    },
    {
      "heading": "The Silver Set and Coordinated Routine",
      "paragraphs": [
        "The reference supplies the metallic environment, entrances, choreography, finger gestures and editing rhythm. Your uploaded subjects supply the cast, so you do not need a futuristic studio or matching outfits in your source photos.",
        "Playback controls and interface graphics embedded in the reference are not requested as part of the scene. AI reconstruction is variable, so inspect hands, geometry and transitions before sharing."
      ]
    },
    {
      "heading": "Watch Three No Scrubs Examples",
      "paragraphs": [
        "The homepage card uses show1 and this page displays all three examples in equal-sized cards. Their different subjects illustrate how the same general routine can look with a new cast.",
        "The show runtimes are approximately 21.9, 15.72 and 21.37 seconds. Watching a shorter example does not select a shorter output: generation follows the configured 22-second reference tier."
      ]
    },
    {
      "heading": "No Scrubs AI Pricing and Output",
      "paragraphs": [
        "The configured output is 22 seconds in 16:9. A generation costs 147 Credits at 480P, 367 Credits at 720P or 1027 Credits at 1080P. The shared quote is shown before submission.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration and does not also deduct Credits. For more group formats, explore Chipmunks Dance AI, Tiny Desk AI or Dito Ang Tingin AI."
      ]
    }
  ],
  "faqHeading": "No Scrubs AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I need?",
      "answer": "Three photos are required: Center, Left and Right. Upload one intended subject per photo and keep the same role order."
    },
    {
      "question": "Are Left and Right based on the viewer?",
      "answer": "Yes. They refer to the positions visible to the viewer in the trio group shots. The prompt keeps those subjects consistent through the close-ups."
    },
    {
      "question": "Can I choose a different background?",
      "answer": "This template uses the configured silver-set reference. It does not include a separate background upload or scene selector."
    },
    {
      "question": "How long is the generated video?",
      "answer": "The approximately 21.9-second reference uses the 22-second tier in 16:9. The three show videos are previews, not duration options."
    },
    {
      "question": "How much does it cost?",
      "answer": "The costs are 147 / 367 / 1027 Credits at 480P / 720P / 1080P. Alternatively, a $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Do I need an account?",
      "answer": "Sign in to generate with Credits. The available One-Time Pass supports guest checkout; keep the same browser session and save your downloaded result."
    },
    {
      "question": "Is this an official TLC video or an exact reproduction?",
      "answer": "No. This is an independent AI-generated format. Likeness, choreography, hands and audio can vary. Upload authorized photos and check any third-party music or likeness rights before publishing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
"dito-ang-tingin-ai": {
  "heading": "What Is the Dito Ang Tingin AI Template?",
  "paragraphs": [
    "Dito Ang Tingin AI brings two uploaded subjects into a playful partner-reveal scene. The foreground performer starts alone, gestures toward the camera and briefly covers the lens with a hand. When the view opens again, a partner leans into the frame from behind and joins the expressions and pointing movements. The restaurant setting and close portrait composition make the interaction feel casual and immediate. FaceOnTrend uses your photos to define the two main subjects while the reference guides the movement and reveal timing. You do not need to record your own performance or assemble a scene prompt.",
    "Upload two separate, authorized photos in role order: Image 1 is the seated foreground lead, and Image 2 is the partner behind them. The uploaded reference and display video both measure approximately 14.19 seconds in a 9:16 frame; generation uses the fourteen-second tier. Choose 480P, 720P or 1080P and review the quote before starting. Clear photos with visible upper-body context help the model interpret clothing, hands and the leaning pose. AI likeness, gestures and sound can vary, so inspect the completed video before downloading or sharing."
  ],
  "aliases": [
    "Dito Ang Tingin partner reveal",
    "Dito Ang Tingin couple AI video",
    "Hand-cover partner reveal AI"
  ],
  "sections": [
    {
      "heading": "How to Make a Dito Ang Tingin AI Video",
      "subsections": [
        {
          "heading": "1. Upload Two Subject Photos",
          "paragraph": "Choose one JPG, PNG or WEBP photo for each role, up to 5 MB per image. Image 1 defines the foreground lead; Image 2 defines the partner who appears behind them. Both photos are required."
        },
        {
          "heading": "2. Choose Your Resolution",
          "paragraph": "The scene uses the 14-second tier in 9:16. Select 480P, 720P or 1080P, review the Credits quote or One-Time Pass option, and complete the photo authorization checks."
        },
        {
          "heading": "3. Generate and Review the Reveal",
          "paragraph": "Watch the hand-cover transition, partner entrance and gestures in the finished result. Once available, download the video from the existing account or guest-order workflow. Processing time depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "One Photo for Each Role",
      "paragraphs": [
        "The foreground subject remains the lead before and after the reveal. The second photo belongs to the partner who leans into view behind the lead, rather than another copy of the foreground subject.",
        "The model is instructed to preserve each uploaded subject’s own appearance and clothing or markings, not the source performers’ identities or recognizable outfits. Background diners remain unobtrusive fictional AI extras."
      ]
    },
    {
      "heading": "Follow the Hand-Cover Reveal",
      "paragraphs": [
        "The reference guides the opening solo gestures, reach toward the lens and coordinated partner moment. The second subject should join at the reveal rather than appear at the start.",
        "The fixed portrait framing keeps the interaction close to the camera. Hands, expressions, movement and audio are generated and may differ from the example, so check the complete clip before posting."
      ]
    },
    {
      "heading": "What Photos Work Best?",
      "paragraphs": [
        "Use clear, evenly lit images with one identifiable subject in each photo. Include hair, clothing and some body context where possible. Avoid heavy blur, covered features and extreme face-only crops.",
        "People, pets, animals or illustrated characters can guide the cast. Non-human subjects should retain their own anatomy, with gestures adapted naturally. Use only photos and likenesses you are authorized to upload."
      ]
    },
    {
      "heading": "Dito Ang Tingin Output and Pricing",
      "paragraphs": [
        "The 14-second tier costs 93 Credits at 480P, 233 Credits at 720P or 653 Credits at 1080P. The selected quote is displayed before generation. All account-based formats share the existing Credits wallet.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration with no template restrictions. It does not also spend Credits. For another two-person scene, explore Ain’t You My Gangsta B AI or I Love The Smiths AI."
      ]
    }
  ],
  "faqHeading": "Dito Ang Tingin AI FAQ",
  "faqs": [
    {
      "question": "What happens in the Dito Ang Tingin video?",
      "answer": "The foreground lead starts alone, covers the lens with a hand and reveals a partner behind them. Both then follow the reference’s expressions and pointing gestures."
    },
    {
      "question": "How many photos do I upload?",
      "answer": "Two photos are required. Image 1 is the foreground lead; Image 2 is the partner who joins behind them. Upload one intended subject per photo."
    },
    {
      "question": "When does the partner appear?",
      "answer": "The prompt follows the reference reveal timing, so the partner is instructed to join after the hand-cover moment rather than appear from the opening frame. AI timing can vary."
    },
    {
      "question": "What are the output settings?",
      "answer": "The template uses a 14-second, 9:16 tier with 480P, 720P and 1080P options. The reference measures approximately 14.19 seconds."
    },
    {
      "question": "How much does it cost?",
      "answer": "A generation costs 93 / 233 / 653 Credits at 480P / 720P / 1080P. The $9.99 One-Time Pass is an alternative for one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "Can I create it without an account?",
      "answer": "The available One-Time Pass supports guest checkout. Credits generation requires sign-in. Keep the same browser session for guest orders and save the completed video locally."
    },
    {
      "question": "Will the result match the example exactly?",
      "answer": "No exact match is guaranteed. Your photos guide the cast and the reference guides movement and framing, but likeness, hands, expressions, audio and transition timing may vary."
    },
    {
      "question": "What happens after a failed generation?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow; payment refunds follow the Refund Policy."
    }
  ]
},
"aint-you-my-gangsta-b-ai": {
  "heading": "What Is the Ain’t You My Gangsta B Trend?",
  "paragraphs": [
    "Ain’t You My Gangsta B turns a short question-and-answer exchange into a playful two-person video. The asker delivers the questions with a serious expression while the second subject supplies the punchline: enthusiastic agreement in the Yes version or repeated refusal in the No version. FaceOnTrend lets you choose between those two moods and upload a separate photo for each role. You do not need to record a conversation, arrange a location or write a performance prompt. The selected reference guides the scene, gestures and response timing.",
    "Upload two clear, authorized photos in order: Image 1 is the asker and Image 2 is the answerer. Both references are portrait 9:16 clips of approximately 10.2 seconds, and generation uses the ten-second pricing tier. The Yes version follows an outdoor boat scene; No follows an indoor exchange. Choose 480P, 720P or 1080P and review the quote before generating. Three show videos are available as examples, but the Yes and No choices determine the actual reference submitted. AI expressions, likeness, motion and sound can vary, so watch the complete result before sharing."
  ],
  "aliases": [
    "Aint You My Gangsta",
    "Ain’t You My Gangsta B Yes",
    "Ain’t You My Gangsta B No",
    "Ain’t You My Gangsta couple trend"
  ],
  "sections": [
    {
      "heading": "How to Make an Ain’t You My Gangsta B AI Video",
      "subsections": [
        {
          "heading": "1. Choose Yes or No",
          "paragraph": "Select the response before adding photos. Yes follows affirmative nods and enthusiastic answers; No follows head shakes and refusal. Each choice uses its own reference and response instructions."
        },
        {
          "heading": "2. Upload the Asker and Answerer",
          "paragraph": "Add two separate JPG, PNG or WEBP images up to 5 MB each. Image 1 defines the asker and Image 2 the answerer. Use clear features and some visible clothing or body context."
        },
        {
          "heading": "3. Generate and Download",
          "paragraph": "Choose a supported resolution, review the displayed cost and confirm the photo permissions. Once generation completes, review both subjects, response timing and audio, then download the result."
        }
      ]
    },
    {
      "heading": "Yes or No: Pick Your Response",
      "paragraphs": [
        "The Yes scene follows the outdoor sunset and boat reference. The uploaded pair keep their assigned roles while the answerer responds positively.",
        "The No scene follows the indoor reference, with head shakes and a different reaction from the asker. Changing the choice changes both the reference and the corresponding generation instructions."
      ]
    },
    {
      "heading": "What Photos Work Best?",
      "paragraphs": [
        "Choose evenly lit photos with one identifiable subject in each image. Avoid blur, covered features and extreme face-only crops that leave little clothing or body context. Upload only subjects you are authorized to depict.",
        "The model is instructed to preserve the uploaded subjects rather than the reference cast. Non-human subjects retain their species and anatomy, with gestures adapted naturally. Generated mouths, hands and expressions can vary."
      ]
    },
    {
      "heading": "Output and Pricing",
      "paragraphs": [
        "Both versions use a 10-second, 9:16 output tier. The costs are 67 Credits at 480P, 167 at 720P or 467 at 1080P. The selected version does not add a surcharge.",
        "The $9.99 One-Time Pass covers one selected version at 720P at the template’s shortest available duration and does not also spend wallet Credits. For another two-person scene, explore I Love The Smiths AI or End of Watch AI."
      ]
    }
  ],
  "faqHeading": "Ain’t You My Gangsta B AI FAQ",
  "faqs": [
    {
      "question": "What is Ain’t You My Gangsta B?",
      "answer": "It is a call-and-response meme in which an asker delivers questions and the answerer agrees or refuses. This page offers separate Yes and No reference versions."
    },
    {
      "question": "How many photos are required?",
      "answer": "Two photos are required. Image 1 is the asker; Image 2 is the answerer. Keep the order consistent in both versions."
    },
    {
      "question": "What changes when I select No?",
      "answer": "The generator uses the indoor No reference and negative-response instructions instead of the outdoor Yes scene. The duration and resolution prices stay the same."
    },
    {
      "question": "How long is the video?",
      "answer": "Both versions use the 10-second tier in a 9:16 frame. The references measure approximately 10.215 seconds for Yes and 10.238 seconds for No."
    },
    {
      "question": "How much does it cost?",
      "answer": "A generation costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. Alternatively, a $9.99 One-Time Pass covers one version at 720P at the template’s shortest available duration."
    },
    {
      "question": "Do I need an account?",
      "answer": "Sign in for Credits. The available One-Time Pass supports guest checkout; keep the same browser session to access your order and download your result."
    },
    {
      "question": "Will the sound and expressions be identical?",
      "answer": "Exact dialogue, audio and lip-sync are not guaranteed. The selected reference guides timing and actions, but AI results can vary. Review the complete result before posting."
    },
    {
      "question": "What if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
"shut-up-stormzy-ai": {
  "heading": "What Is the Shut Up Stormzy AI Trend?",
  "paragraphs": [
    "Shut Up Stormzy AI puts your chosen subject at the front of an outdoor freestyle scene. The format draws on the direct-to-camera energy associated with the Shut Up performance: a lead delivers expressive hand movements and claps while a lively group reacts behind them. On FaceOnTrend, one uploaded photo defines the lead. The reference guides the park setting, body language, framing and timing, while new fictional AI extras form the background crowd. You do not need to film a performance, gather friends or write a generation prompt.",
    "Upload a clear, authorized photo with visible facial features and some upper-body or full-body context. The configured reference measures approximately 26.08 seconds inside a portrait 9:16 container with horizontal imagery and black letterboxing; generation uses the twenty-six-second tier and follows that framing. Choose 480P, 720P or 1080P before submitting. The three example videos show different subjects and runtimes, but they do not select different generation versions. Preview the examples, review the displayed cost and check the complete result before downloading. For another performance style, explore Vossi Bop AI or JME AI Video."
  ],
  "aliases": [
    "Shut Up AI",
    "Stormzy Shut Up AI",
    "Shut Up freestyle AI video",
    "Stormzy freestyle trend"
  ],
  "sections": [
    {
      "heading": "How to Make a Shut Up Stormzy AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Lead Photo",
          "paragraph": "Choose one JPG, PNG or WEBP photo up to 5 MB. Keep the subject unobstructed and include clothing or body context where possible. Your photo defines the foreground lead; you do not need separate crowd photos."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "Select 480P, 720P or 1080P for the configured 26-second scene. Review the Credits quote or the $9.99 One-Time Pass. Confirm the photo permissions before generating; the pass and Credits use separate purchase workflows."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "The reference supplies the movement and scene timing. Once generation completes, inspect the lead, hands, background extras and audio before downloading. Processing time depends on the provider and queue; no fixed completion time is promised."
        }
      ]
    },
    {
      "heading": "Bring Your Photo Into an Outdoor Freestyle Scene",
      "paragraphs": [
        "The uploaded subject stays in the foreground through the claps, gestures and performance beats. The model is instructed to preserve that subject’s own appearance and clothing or markings, rather than inherit the reference performer’s identity or outfit.",
        "The background group is part of the visual atmosphere. Its approximate size and energy follow the reference, but the extras are newly generated fictional people, not the original crowd. Their appearance and reactions can vary."
      ]
    },
    {
      "heading": "Watch Three Shut Up Stormzy AI Examples",
      "paragraphs": [
        "The homepage card uses show1. The detail page presents all three shows in the same example-gallery layout, so you can compare different subjects without switching to an external site.",
        "Show1 is approximately 9.79 seconds, show2 is 26.08 seconds and show3 is 9.8 seconds. These are preview runtimes. A new generation uses the configured 26-second reference, not the runtime of whichever example you watch."
      ]
    },
    {
      "heading": "What Photos Work Best for Shut Up Stormzy AI?",
      "paragraphs": [
        "Use even lighting, a sharp image and one clear subject. A face-only crop can leave the model without enough clothing and body context for the hand movements. Avoid heavy blur or objects covering important features.",
        "A person, pet, animal or illustrated character can guide the lead. Non-human subjects should keep their own species and anatomy, with gestures adapted naturally. AI likeness, hands and motion can vary, so inspect the full video before sharing."
      ]
    },
    {
      "heading": "Shut Up Stormzy AI Output and Pricing",
      "paragraphs": [
        "The 26-second tier costs 173 Credits at 480P, 433 Credits at 720P or 1213 Credits at 1080P. The selected quote is shown before generation and uses the shared account wallet.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration with no template restrictions. It does not also deduct Credits for that job. Guest buyers should keep the browser session and save their downloaded video."
      ]
    },
    {
      "heading": "Explore More Freestyle and Music Formats",
      "paragraphs": [
        "Try Vossi Bop AI for a bridge performance or JME AI Video for another direct-to-camera freestyle format. Tiny Desk AI offers a different music-scene setup with multiple photo roles. Each page shows its own photo requirements, reference-led behavior and price before purchase."
      ]
    }
  ],
  "faqHeading": "Shut Up Stormzy AI FAQ",
  "faqs": [
    {
      "question": "Was FaceOnTrend the first website to launch this template?",
      "answer": "Yes. Based on our launch research, FaceOnTrend was the first website to launch a dedicated Shut Up Stormzy AI generator. You can watch the examples, upload your photo and create the format directly on FaceOnTrend."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Upload one clear, authorized photo for the foreground lead. No separate crowd photos are required. The background performers are new fictional AI extras, not the original reference cast."
    },
    {
      "question": "How long is the generated video?",
      "answer": "Generation uses the 26-second tier and the approximately 26.08-second reference. The shorter first and third example videos are display previews, not additional output-duration choices."
    },
    {
      "question": "What resolution and framing are available?",
      "answer": "Choose 480P, 720P or 1080P. The reference has a 9:16 portrait container with horizontal imagery and black letterboxing. The motion-control workflow follows the configured reference framing rather than promising a new full-height crop."
    },
    {
      "question": "How much does Shut Up Stormzy AI cost?",
      "answer": "The 26-second tier costs 173 / 433 / 1213 Credits at 480P / 720P / 1080P. Alternatively, the $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration. The pass does not also charge wallet Credits."
    },
    {
      "question": "Do I need an account?",
      "answer": "Sign in to generate with your Credits wallet. The available One-Time Pass supports guest checkout without an account. Keep the same browser session to access your guest order and save the completed video locally."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task returns its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds are handled under the Refund Policy, not automatically promised for every unsatisfactory result."
    },
    {
      "question": "Is this an official Stormzy video or a guarantee of identical results?",
      "answer": "No. This is an independent AI-generated format and is not affiliated with Stormzy or a record label. Your uploaded subject guides the lead, and AI motion, likeness, background extras and sound can vary. Use authorized photos and check any music or other third-party rights before publishing."
    }
  ]
},
"careless-whisper-car-ai": {
  "heading": "What Is the Careless Whisper Car AI Trend?",
  "paragraphs": [
    "Careless Whisper Car AI turns three photos into a dashboard-view comedy about a missing snack bag and an awkward stare. The front passenger has the chips, the driver reaches across for a bite and the back-seat friend takes the bag away. A mistaken reach toward the passenger’s lap turns into a brief, non-explicit misunderstanding as the cast reacts. The joke comes from the pause, the glances and the fixed camera rather than elaborate scenery. Also known as the car staring contest, this format lets you cast your own trio without filming inside a parked car. Your uploaded reference guides the movement and timing while the photos define the three subjects.",
    "Upload one separate image for each seat: driver first, front passenger second and back-seat passenger third. All three photos are required and keep those roles throughout the scene. The configured source is approximately 14.87 seconds in a vertical 9:16 frame, using the fifteen-second pricing tier. Choose 480P, 720P or 1080P and review the displayed price before submitting. You can create the scene in your browser without filming inside a car or writing a custom prompt. Clear, distinct photos help keep the cast recognizable during the quick reactions, though AI gestures, likeness and timing can vary. For another awkward encounter, explore First Time in a Fancy Cafe AI or Manchester United Locker Room AI."
  ],
  "aliases": [
    "Careless Whisper car meme",
    "Car staring contest AI",
    "The Office Car AI",
    "Awkward car snack AI video"
  ],
  "sections": [
    {
      "heading": "The Chips, the Reach and the Car Staring Contest",
      "paragraphs": [
        "The back-seat snack thief, driver and front passenger have distinct parts in the joke. Keep the three photos in the labeled seat order so each subject follows the intended role rather than another website’s upload order.",
        "The Careless Whisper name identifies the meme; the generator does not guarantee an exact recording of the song. Audio is enabled, but music and synchronization may vary. Check the finished clip and relevant music rights before posting."
      ]
    },
    {
      "heading": "How to Make Careless Whisper Car AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Three Role Photos",
          "paragraph": "Three separate photos are required. Image 1 is the driver, Image 2 is the front passenger, and Image 3 is the back-seat passenger."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "The approximately 14.87-second 9:16 source uses the fifteen-second tier: 100 Credits at 480P, 250 at 720P or 700 at 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Complete the photo permission statements and submit the scene. Watch the complete result, check the role assignments and reactions, then use the authorized preview and download controls when it is ready."
        }
      ]
    },
    {
      "heading": "Driver, Front Passenger and Back-Seat Roles",
      "paragraphs": [
        "Image 1 follows the driver at the steering wheel, shown on the viewer’s right in the opening frame. Image 2 follows the front passenger on the left. Image 3 follows the back-seat passenger. Roles remain fixed throughout.",
        "Use distinct images with clearly visible features and clothing so each subject remains recognizable. The prompt follows the source staging without inheriting the original actors’ identities or distinctive outfits."
      ]
    },
    {
      "heading": "What Happens in the Car Scene?",
      "paragraphs": [
        "The comedy comes from a simple misunderstanding: the driver wants a snack, reaches in the wrong place and notices the passenger’s response. The rear passenger and bag of chips help set up the joke. The scene remains a brief, fully clothed awkward encounter without explicit or sexualized detail.",
        "The reference guides the dashboard viewpoint, hand movement, snack handling and reaction timing. The prompt keeps the three subjects in their assigned seats and asks for coherent hands, bodies and props. Results can vary during fast gestures."
      ]
    },
    {
      "heading": "Video Specifications and Credits",
      "paragraphs": [
        "The approximately 14.87-second 9:16 source uses the fifteen-second tier: 100 Credits at 480P, 250 at 720P or 700 at 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently.",
        "The displayed quote and server reservation use the same shared pricing rules. One-Time Pass does not also deduct Credits for the same job."
      ]
    },
    {
      "heading": "What Photos Work Best?",
      "paragraphs": [
        "Use one clear subject per JPG, PNG or WEBP file, up to 5 MB each. Even lighting, unobstructed features and visible hair, clothing and upper-body details give more context than an extreme face crop.",
        "Pets, animals and illustrated subjects retain their own species and anatomy in the prompt, with gestures adapted to their form. Avoid crowded group photos, heavy filters and objects covering the subject."
      ]
    },
    {
      "heading": "Review the Finished Comedy Before Sharing",
      "paragraphs": [
        "The prompt uses your uploaded subjects rather than the original actors’ identities. Audio is enabled, but exact dialogue, soundtrack and synchronization are not guaranteed. Review the finished video before sharing.",
        "Use authorized photos and likenesses and check music and other third-party rights. Keep the scene fully clothed and non-explicit, follow platform AI disclosure rules and present the result as generated media. FaceOnTrend is independent and not affiliated with the owners of Careless Whisper or the social platforms where the trend appears."
      ]
    }
  ],
  "faqHeading": "Careless Whisper Car AI FAQ",
  "faqs": [
    {
      "question": "Was FaceOnTrend the first website to launch Careless Whisper Car AI template?",
      "answer": "Based on our research, FaceOnTrend was the first website to launch a dedicated generator for Careless Whisper Car AI template. You can preview the scene, upload the driver, front passenger and back-seat passenger photos, and review the resolution and price before generating."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Three separate photos are required. Image 1 is the driver, Image 2 is the front passenger, and Image 3 is the back-seat passenger."
    },
    {
      "question": "Which seat does each photo control?",
      "answer": "Image 1 follows the driver at the steering wheel, shown on the viewer’s right in the opening frame. Image 2 follows the front passenger on the left. Image 3 follows the back-seat passenger. Roles remain fixed throughout."
    },
    {
      "question": "What are the video specifications and prices?",
      "answer": "The approximately 14.87-second 9:16 source uses the fifteen-second tier: 100 Credits at 480P, 250 at 720P or 700 at 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration independently."
    },
    {
      "question": "Is FaceOnTrend the best AI template generator for this car scene?",
      "answer": "FaceOnTrend is built to make this template straightforward: preview the scene, upload three clearly labeled roles, compare resolution prices and generate in the browser. The best fit depends on the example, photo requirements and output you want."
    },
    {
      "question": "Does the finished scene keep the original actors or exact audio?",
      "answer": "The prompt uses your uploaded subjects rather than the original actors’ identities. Audio is enabled, but exact dialogue, soundtrack and synchronization are not guaranteed. Review the finished video before sharing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I share the result?",
      "answer": "Use authorized photos and likenesses and check music and other third-party rights. Keep the scene fully clothed and non-explicit, follow platform AI disclosure rules and present the result as generated media. FaceOnTrend is independent and not affiliated with the owners of Careless Whisper or the social platforms where the trend appears."
    }
  ]
},
"manchester-united-locker-room-ai": {
  "heading": "What Is the Spin That Coupe Like What AI Format?",
  "paragraphs": [
    "Spin That Coupe Like What AI turns your uploaded subjects into the cast of a short reference-led performance. Put your three subjects into a football locker-room encounter. One sits, one stands and the third comes through the door, following the reference scene. The source guides the camera, scene timing and movement while the uploaded photos guide the subjects’ own appearances. You can explore the format directly in the browser without filming the scene yourself or writing a custom prompt. The goal is a recognizable, coherent sequence around the cast you choose, with consistent clothing, features and body proportions as the action develops.",
    "Upload all three photos: Image 1 is the seated person, Image 2 is the person already standing, and Image 3 is the person who enters through the door. Roles remain fixed throughout. The reference is approximately 9.1 seconds in 9:16; pricing uses the 10-second tier. Choose 480P, 720P or 1080P and review the displayed Credits quote before starting. Use separate, clear JPG, PNG or WEBP photos up to 5 MB each, with unobstructed features and visible clothing or body context. Both likeness and motion can vary during AI generation, so inspect the full result before sharing. The three uploaded examples are previews rather than additional reference choices. For another character-driven format, explore End of Watch AI or JME AI Video."
  ],
  "aliases": [
    "Spin That Coupe Like What",
    "Spin That Coupe Like What AI",
    "Manchester United Locker Room AI",
    "Locker-room meme AI"
  ],
  "sections": [
    {
      "heading": "What Happens in the Locker Room Scene?",
      "paragraphs": [
        "The scene begins beside a bench and hanging football shirts. One subject stays seated while a second is already standing in the room. A third comes through the door, creating a three-way encounter that the handheld camera follows. The prompt binds each uploaded image to that specific role, including when someone moves out of view and returns.",
        "Use your three photos to choose the cast rather than relying on the people in the source. Check the complete result for consistent appearances, coherent gestures and a clear entrance. This is a fictional fan-inspired scene, not footage of a real club event."
      ]
    },
    {
      "heading": "How to Make a Spin That Coupe Like What AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Role Photos",
          "paragraph": "Upload all three photos: Image 1 is the seated person, Image 2 is the person already standing, and Image 3 is the person who enters through the door. Roles remain fixed throughout. The reference is approximately 9.1 seconds in 9:16; pricing uses the 10-second tier."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "Select 480P, 720P or 1080P, review the quote and complete the required photo permissions. The page uses the shared server-owned pricing rules."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Submit your photos, wait for the task result and review the complete scene. Use the authorized preview and download controls when the video is ready."
        }
      ]
    },
    {
      "heading": "Keep the Roles Consistent",
      "paragraphs": [
        "Upload all three photos: Image 1 is the seated person, Image 2 is the person already standing, and Image 3 is the person who enters through the door. Roles remain fixed throughout. The reference is approximately 9.1 seconds in 9:16; pricing uses the 10-second tier.",
        "The prompt excludes the original source performers’ identities. Your subjects retain their own features, clothes or markings. Pets, animals and illustrated characters keep their species and anatomy with naturally adapted gestures."
      ]
    },
    {
      "heading": "Preview Three Example Videos",
      "paragraphs": [
        "The homepage card uses show1. This page displays all three examples, measured at 9.1, 8.682, 9.1 seconds. Playing a preview does not change the source or generation settings."
      ]
    },
    {
      "heading": "Video Specifications and Credits",
      "paragraphs": [
        "The reference uses 9:16. The ten-second pricing tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately.",
        "The One-Time Pass and Credits wallet retain independent payment and entitlement flows. The same job does not also consume Credits when generated through One-Time Pass."
      ]
    },
    {
      "heading": "Photo Tips for Better Results",
      "paragraphs": [
        "Use sharp, well-lit JPG, PNG or WEBP images up to 5 MB, one subject per file. Visible hair, clothing and body context help guide the movement.",
        "Avoid hidden faces, strong blur, crowded group photos and heavy filters. Use images you have permission to process. A tightly cropped face supplies less guidance for body and clothing details."
      ]
    },
    {
      "heading": "Review Your Scene Before Sharing",
      "paragraphs": [
        "Audio is enabled, but exact words, voice, soundtrack and synchronization are not guaranteed. Review the result and music rights before posting.",
        "Check subject consistency, gestures, camera movement and the full interaction before sharing. Follow photo, likeness and music permissions and the destination platform’s AI disclosure rules."
      ]
    }
  ],
  "faqHeading": "Spin That Coupe Like What AI FAQ",
  "faqs": [
    {
      "question": "How many photos are required?",
      "answer": "Three photos are required: seated person first, standing person second, entering person third."
    },
    {
      "question": "Which photo controls each role?",
      "answer": "Upload all three photos: Image 1 is the seated person, Image 2 is the person already standing, and Image 3 is the person who enters through the door. Roles remain fixed throughout. The reference is approximately 9.1 seconds in 9:16; pricing uses the 10-second tier."
    },
    {
      "question": "Can I select a different example as the reference?",
      "answer": "No. The three examples are display previews. Every generation uses the single configured reference."
    },
    {
      "question": "What are the video specifications and prices?",
      "answer": "The reference uses 9:16. The ten-second pricing tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately."
    },
    {
      "question": "What photos work best?",
      "answer": "Use sharp, well-lit JPG, PNG or WEBP images up to 5 MB, one subject per file. Visible hair, clothing and body context help guide the movement."
    },
    {
      "question": "Is the original dialogue or soundtrack guaranteed?",
      "answer": "Audio is enabled, but exact words, voice, soundtrack and synchronization are not guaranteed. Review the result and music rights before posting."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases reserved Credits through the existing failure flow. One-Time Pass uses its separate recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is this an official production?",
      "answer": "No. This is an independent AI-generated format. Use authorized photos and likenesses and follow platform disclosure rules. FaceOnTrend does not grant rights to any club, artist, music or other third-party material."
    }
  ]
},
"schooling-seniors-ai": {
  "heading": "What Is the Schooling Seniors AI Format?",
  "paragraphs": [
    "Schooling Seniors AI turns your uploaded subjects into the cast of a short reference-led performance. Step into the Schooling Seniors freestyle. Your photo leads the late-night car park performance; add a second photo for the opening partner. The source guides the camera, scene timing and movement while the uploaded photos guide the subjects’ own appearances. You can explore the format directly in the browser without filming the scene yourself or writing a custom prompt. The goal is a recognizable, coherent sequence around the cast you choose, with consistent clothing, features and body proportions as the action develops.",
    "Image 1 is the lead who approaches the camera. Image 2 is the optional opening partner. Without Image 2, that role is a new fictional AI extra. The reference is approximately 9.47 seconds, preformatted to 16:9 with side padding; pricing uses the 10-second tier. Choose 480P, 720P or 1080P and review the displayed Credits quote before starting. Use separate, clear JPG, PNG or WEBP photos up to 5 MB each, with unobstructed features and visible clothing or body context. Both likeness and motion can vary during AI generation, so inspect the full result before sharing. The three uploaded examples are previews rather than additional reference choices. For another character-driven format, explore End of Watch AI or JME AI Video."
  ],
  "aliases": [
    "Schooling Seniors AI video",
    "Schooling Seniors meme",
    "Schooling Seniors scene"
  ],
  "sections": [
    {
      "heading": "How to Make a Schooling Seniors AI Video",
      "subsections": [
        {
          "heading": "1. Upload Your Role Photos",
          "paragraph": "Image 1 is the lead who approaches the camera. Image 2 is the optional opening partner. Without Image 2, that role is a new fictional AI extra. The reference is approximately 9.47 seconds, preformatted to 16:9 with side padding; pricing uses the 10-second tier."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "Select 480P, 720P or 1080P, review the quote and complete the required photo permissions. The page uses the shared server-owned pricing rules."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Submit your photos, wait for the task result and review the complete scene. Use the authorized preview and download controls when the video is ready."
        }
      ]
    },
    {
      "heading": "Keep the Roles Consistent",
      "paragraphs": [
        "Image 1 is the lead who approaches the camera. Image 2 is the optional opening partner. Without Image 2, that role is a new fictional AI extra. The reference is approximately 9.47 seconds, preformatted to 16:9 with side padding; pricing uses the 10-second tier.",
        "The prompt excludes the original source performers’ identities. Your subjects retain their own features, clothes or markings. Pets, animals and illustrated characters keep their species and anatomy with naturally adapted gestures."
      ]
    },
    {
      "heading": "Preview Three Example Videos",
      "paragraphs": [
        "The homepage card uses show1. This page displays all three examples, measured at 9.467, 9.774, 9.08 seconds. Playing a preview does not change the source or generation settings."
      ]
    },
    {
      "heading": "Video Specifications and Credits",
      "paragraphs": [
        "The reference uses 16:9. The ten-second pricing tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately.",
        "The One-Time Pass and Credits wallet retain independent payment and entitlement flows. The same job does not also consume Credits when generated through One-Time Pass."
      ]
    },
    {
      "heading": "Photo Tips for Better Results",
      "paragraphs": [
        "Use sharp, well-lit JPG, PNG or WEBP images up to 5 MB, one subject per file. Visible hair, clothing and body context help guide the movement.",
        "Avoid hidden faces, strong blur, crowded group photos and heavy filters. Use images you have permission to process. A tightly cropped face supplies less guidance for body and clothing details."
      ]
    },
    {
      "heading": "Review Your Scene Before Sharing",
      "paragraphs": [
        "Audio is enabled, but exact words, voice, soundtrack and synchronization are not guaranteed. Review the result and music rights before posting.",
        "Check subject consistency, gestures, camera movement and the full interaction before sharing. Follow photo, likeness and music permissions and the destination platform’s AI disclosure rules."
      ]
    }
  ],
  "faqHeading": "Schooling Seniors AI FAQ",
  "faqs": [
    {
      "question": "How many photos are required?",
      "answer": "One lead photo is required; the opening-partner photo is optional. Without it, the prompt requests a new fictional AI extra."
    },
    {
      "question": "Which photo controls each role?",
      "answer": "Image 1 is the lead who approaches the camera. Image 2 is the optional opening partner. Without Image 2, that role is a new fictional AI extra. The reference is approximately 9.47 seconds, preformatted to 16:9 with side padding; pricing uses the 10-second tier."
    },
    {
      "question": "Can I select a different example as the reference?",
      "answer": "No. The three examples are display previews. Every generation uses the single configured reference."
    },
    {
      "question": "What are the video specifications and prices?",
      "answer": "The reference uses 16:9. The ten-second pricing tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately."
    },
    {
      "question": "What photos work best?",
      "answer": "Use sharp, well-lit JPG, PNG or WEBP images up to 5 MB, one subject per file. Visible hair, clothing and body context help guide the movement."
    },
    {
      "question": "Is the original dialogue or soundtrack guaranteed?",
      "answer": "Audio is enabled, but exact words, voice, soundtrack and synchronization are not guaranteed. Review the result and music rights before posting."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases reserved Credits through the existing failure flow. One-Time Pass uses its separate recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is this an official production?",
      "answer": "No. This is an independent AI-generated format. Use authorized photos and likenesses and follow platform disclosure rules. FaceOnTrend does not grant rights to any club, artist, music or other third-party material."
    }
  ]
},
  "can-i-ride-dance-ai": {
  "heading": "What Is the Can I Ride Dance AI Trend?",
  "paragraphs": [
    "Can I Ride Dance AI brings two subjects into a short, synchronized routine built around bouncing steps, lifted fists, overhead waves and crossed-arm gestures. The format is also searched as the Cadillac dance and Can I Ride TikTok dance. FaceOnTrend uses your uploaded performance reference to guide the movement, spacing and camera while two separate photos identify the dancers. This version follows a nighttime outdoor duet in a vertical frame, with the pair facing the camera and moving together. You can explore the routine without learning the steps or recording a dance yourself.",
    "Upload the left dancer as Image 1 and the right dancer as Image 2. Both photos are required, and those opening-frame assignments remain consistent through the performance. The configured reference is approximately 9.94 seconds in 9:16, with pricing based on the ten-second tier. Three example videos show the effect before you generate; they are previews rather than separate version choices. Choose 480P, 720P or 1080P, review the quote and complete the photo permissions before submitting. Clear body and clothing details help the model distinguish the pair during quick gestures. For another partner dance, explore Jisoo Addicted Dance AI or Hop Hop Hop AI."
  ],
  "aliases": [
    "Can I Ride TikTok dance",
    "Cadillac dance",
    "Can I Ride duo dance",
    "Can I Ride dance challenge"
  ],
  "sections": [
    {
      "heading": "How to Make a Can I Ride Dance AI Video",
      "subsections": [
        {
          "heading": "1. Upload Two Dancer Photos",
          "paragraph": "Add one clear photo for each subject. Image 1 follows the left dancer and Image 2 follows the right dancer in the reference’s opening frame. Both inputs are required for this duet."
        },
        {
          "heading": "2. Choose Resolution and Review the Quote",
          "paragraph": "Select 480P, 720P or 1080P. This page uses one approximately 9.94-second vertical reference and the ten-second pricing tier. Complete the required permission statements and review the cost before generating."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Submit through the existing generation flow, then watch the full result when it is ready. Check each dancer’s appearance, movement and hands before using the authorized preview and download controls. No custom prompt is needed."
        }
      ]
    },
    {
      "heading": "Left and Right Dancer Photo Order",
      "paragraphs": [
        "Image 1 maps to the performer on the viewer’s left in the opening frame. Image 2 maps to the performer on the right. The prompt keeps those assignments tied to the same movement tracks throughout the routine.",
        "Use separate, distinct photos so both appearances remain readable. Hair, clothing, colors and proportions come from the uploaded subjects rather than the original dancers. The configured prompt requests two performers and excludes unrelated dancers or duplicates."
      ]
    },
    {
      "heading": "What Happens in the Can I Ride Dance Video?",
      "paragraphs": [
        "The reference shows two performers moving together outdoors at night. Their sequence includes rhythmic bounces, raised hands, waves and crossed-arm gestures, with the phone camera keeping the pair in view. The source guides the timing and order of the movements.",
        "The result is a new generated performance around the uploaded pair. Fast hands, overlapping arms and small hops can vary between runs, so review the entire clip for anatomy, identity consistency and stable foot contact."
      ]
    },
    {
      "heading": "Preview Three Can I Ride Dance Examples",
      "paragraphs": [
        "The homepage card uses the first uploaded example. This detail page displays all three, measured at approximately 10.29, 9.91 and 9.94 seconds. They provide different previews of the effect before you spend Credits or use a One-Time Pass.",
        "Playing an example does not select a new generation version. Every submission uses the single configured approximately 9.94-second reference, the same left-and-right role assignment and the selected resolution."
      ]
    },
    {
      "heading": "Can I Ride Dance Specifications and Credits",
      "paragraphs": [
        "The generation follows a 9:16 reference through NanoAPI Genjutsu 1.0. Its ten-second pricing tier costs 67 Credits at 480P, 167 Credits at 720P or 467 Credits at 1080P. The generator quote and server reservation use the same shared price source.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement flow. It does not also charge Credits for that job. The template’s configured duration applies without an additional duration surcharge to One-Time Pass."
      ]
    },
    {
      "heading": "What Photos Work Best for This Duo Dance?",
      "paragraphs": [
        "Use one subject per JPG, PNG or WEBP photo, up to 5 MB each. Choose sharp, well-lit images with unobstructed identifying features and visible clothing. Full or partial body context helps during the arm waves and steps; a face-only crop gives less guidance for the rest of the dancer.",
        "People, pets, animals and illustrated subjects retain their own appearance and anatomy in the prompt. Movement is adapted to their form. Avoid crowded group photos, heavy filters and objects hiding the subject, and use images you have permission to process."
      ]
    },
    {
      "heading": "Sound and Sharing Your Can I Ride Video",
      "paragraphs": [
        "The dance trend is associated with “Can I Ride” by SIDEPIECE and 95 South. Audio is enabled in this FaceOnTrend format, but exact soundtrack reproduction and beat synchronization are not guaranteed. Listen to the finished video before posting.",
        "Check photo, likeness and music permissions, and follow the destination platform’s AI disclosure rules. For a different dance sequence, compare Toc Toc Dance AI or Bad Times AI; each page keeps its own photo requirements, source and price."
      ]
    }
  ],
  "faqHeading": "Can I Ride Dance AI FAQ",
  "faqs": [
    {
      "question": "What is the Can I Ride Dance AI trend?",
      "answer": "It is a short dance format featuring rhythmic bounces, waves and crossed-arm gestures. This FaceOnTrend version generates a duet using the subjects from two uploaded photos and a configured motion reference."
    },
    {
      "question": "Is Can I Ride also called the Cadillac dance?",
      "answer": "Yes. Cadillac dance and Can I Ride TikTok dance are related search names for the routine. This page offers the two-photo duet version."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Two separate photos are required. Upload the opening-frame left dancer as Image 1 and the right dancer as Image 2. This page does not provide separate solo or pet-only generation versions."
    },
    {
      "question": "Can I choose between the three display videos?",
      "answer": "The three videos are previews only. Every generation uses the single configured approximately 9.94-second 9:16 reference; playing another example does not change the version or price."
    },
    {
      "question": "What are the output specifications and Credits prices?",
      "answer": "The reference is approximately 9.94 seconds in 9:16. The ten-second tier costs 67 / 167 / 467 Credits at 480P / 720P / 1080P. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately."
    },
    {
      "question": "Does the result include the exact Can I Ride song?",
      "answer": "Audio is enabled, but exact song reproduction and beat synchronization are not guaranteed. Review the finished audio and any third-party music rights before sharing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I use pet or illustrated character photos?",
      "answer": "The prompt supports pets, animals and illustrated subjects while preserving their species and anatomy. Two photos are still required for this duet, and movements are adapted to the subjects’ forms. Results can vary."
    }
  ]
},
  "i-love-the-smiths-ai": {
  "heading": "What Is the I Love The Smiths AI Trend?",
  "paragraphs": [
    "I Love The Smiths AI brings two subjects into an elevator conversation built around headphones, a shared music reference and an unexpected moment of connection. Also known as the 500 Days Elevator trend, the format echoes the elevator encounter associated with (500) Days of Summer. In this FaceOnTrend version, one uploaded photo guides the listener on the left and another guides the speaker on the right. Their glances, gestures and reactions follow the configured reference while the model creates a new scene around your chosen pair. You do not need access to an elevator, acting footage or a manually written scene prompt.",
    "Both photo uploads are required. Choose separate, clear images with enough visible hair, clothing and upper-body detail to distinguish the two roles as they turn toward each other. The uploaded reference is approximately 18.76 seconds in a horizontal 16:9 frame; this page uses the nineteen-second pricing tier. You can inspect three example videos before selecting 480P, 720P or 1080P and reviewing the quote. These examples are demonstrations, not additional generation versions. Results can vary in likeness, hand movement, dialogue and timing. For other two-character scenes, compare End of Watch AI or First Time in a Fancy Cafe AI."
  ],
  "aliases": [
    "I Love The Smiths elevator trend",
    "500 Days of Summer AI elevator scene",
    "500 Days Elevator",
    "The Smiths elevator meme",
    "I Love The Smiths AI video"
  ],
  "sections": [
    {
      "heading": "How to Make an I Love The Smiths AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Listener and Speaker",
          "paragraph": "Add two separate photos. Image 1 is the listener on the left in the opening frame, wearing headphones. Image 2 is the speaker on the right. Both are required, and each subject keeps the same role throughout the scene."
        },
        {
          "heading": "2. Choose Resolution and Review Credits",
          "paragraph": "Select 480P, 720P or 1080P and review the price before submitting. This template uses one approximately 18.76-second 16:9 reference and a nineteen-second pricing tier. Complete the photo permission statements for both uploads."
        },
        {
          "heading": "3. Generate, Check and Download",
          "paragraph": "Generate through the existing photo-to-video flow, then review the complete scene when it is ready. Check both subjects, the headphone gesture and the interaction before using the authorized download controls. No real conversation recording is needed."
        }
      ]
    },
    {
      "heading": "Which Photo Plays Each Elevator Role?",
      "paragraphs": [
        "Photo order controls the two roles. The listener starts on the viewer’s left, looking ahead with headphones. The speaker starts on the viewer’s right and turns toward the listener. The motion reference supplies the staging and sequence of reactions.",
        "Use different, readable outfit details to help keep the pair visually distinct. The prompt asks for the uploaded appearances throughout the clip and excludes the reference performers’ identities and distinctive clothing. There is no random role assignment."
      ]
    },
    {
      "heading": "Preview Three I Love The Smiths Examples",
      "paragraphs": [
        "The first example appears on the homepage card, while this page displays all three uploaded examples. Their measured lengths are approximately 19, 17.04 and 19 seconds. Each lets you inspect the scene’s framing, expressions and motion before generating.",
        "These are preview clips rather than a version selector. Playing a different example does not change the configured reference, role order, duration tier or generation price. The reference remains the same for every submission on this page."
      ]
    },
    {
      "heading": "Video Length, Resolution and Credits",
      "paragraphs": [
        "The source is approximately 18.76 seconds in a landscape 16:9 frame. The nineteen-second tier costs 127 Credits at 480P, 317 Credits at 720P or 887 Credits at 1080P. The page quote and server reservation use the same shared pricing configuration.",
        "A $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its independent entitlement flow. It does not also deduct Credits for that job. Account-based Credits generation and guest One-Time Pass purchases retain their existing purchase and recovery behavior."
      ]
    },
    {
      "heading": "What Photos Work Best for the Elevator Scene?",
      "paragraphs": [
        "Upload one subject per JPG, PNG or WEBP image, up to 5 MB per file. Use even lighting, visible features and a clear view of the hairstyle and clothing. Upper-body context helps during the headphone and conversation gestures; an extreme face-only crop provides less information.",
        "Avoid crowded group photos, hidden faces, strong blur and objects covering the subject. The photos do not need to show an elevator or headphones. For pets, animals or illustrated subjects, the prompt retains their own species and visual design while adapting the motion to their anatomy."
      ]
    },
    {
      "heading": "Sound, Dialogue and the Finished Scene",
      "paragraphs": [
        "Audio is enabled for this format. The prompt follows the reference’s conversation rhythm around the short phrase “I love the Smiths” and the listener’s response. Exact wording, vocal performance and synchronization are not guaranteed for every generation.",
        "Watch and listen to the whole result before sharing. Review any soundtrack and likeness rights, apply platform AI disclosures where required, and check for identity drift or unnatural gestures. This is an independent fan-inspired format, not an official film or band product."
      ]
    }
  ],
  "faqHeading": "I Love The Smiths AI FAQ",
  "faqs": [
    {
      "question": "What is the I Love The Smiths AI elevator trend?",
      "answer": "It is a two-character elevator scene centered on headphones, a remark about The Smiths and a surprised reaction. This page generates a new version with the subjects from your two photos."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Two photos are required. Upload the listener as Image 1 and the speaker as Image 2. Each file should show one clear, authorized subject."
    },
    {
      "question": "Which photo is on the left and which is on the right?",
      "answer": "In the opening frame, Image 1 is the listener on the viewer’s left wearing headphones. Image 2 is the speaker on the right. These role assignments stay consistent through the scene."
    },
    {
      "question": "Can I choose between the three examples?",
      "answer": "The three videos are display examples only. Every generation uses the same configured approximately 18.76-second reference; playing another example does not select a different version."
    },
    {
      "question": "What are the video specifications and Credits prices?",
      "answer": "The reference is approximately 18.76 seconds in 16:9. The nineteen-second tier costs 127 / 317 / 887 Credits at 480P / 720P / 1080P. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately."
    },
    {
      "question": "Does the video include the exact original dialogue and song?",
      "answer": "Audio is enabled, and the prompt follows the reference conversation rhythm. Exact dialogue, soundtrack and synchronization are not guaranteed. Review the result and any third-party music rights before posting."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is FaceOnTrend affiliated with the film or The Smiths?",
      "answer": "No. This is an independent fan-inspired AI format. You must have permission to use uploaded photos and likenesses, and check any third-party material and platform rules before sharing or commercial use."
    }
  ]
},
  "shoulder-carry-ai": {
  "heading": "What Is the Shoulder Carry Trend?",
  "paragraphs": [
    "Shoulder Carry AI turns two authorized photos into a short partner performance. One subject starts underneath as the carrier, while the other sits above as the rider. The rider moves down in front during the flip, making the final pose look like a single figure built from two people. Also searched as the I’m the One trend, this format depends on the relationship between the two bodies, the opening pose and a coordinated landing. FaceOnTrend uses the uploaded motion reference so you do not need to lift a partner or film a physical attempt.",
    "Upload the carrier first and the rider second. Both photos are required, and their roles remain fixed throughout generation. The configured source is approximately 8.64 seconds in a vertical 9:16 frame, with a nine-second pricing tier. Three display examples let you review the effect before starting; they are not separate reference or duration choices. Choose 480P, 720P or 1080P and check the price before submitting. Clear outfit and body details help distinguish the pair during the overlapping movement, though AI anatomy and likeness can vary. For other partner routines, explore Jisoo Addicted Dance AI or Hop Hop Hop AI."
  ],
  "aliases": [
    "I’m the One trend",
    "Cause I’m the One shoulder flip",
    "Shoulder Carry AI filter",
    "Shoulder Carry Challenge"
  ],
  "sections": [
    {
      "heading": "How to Make a Shoulder Carry AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Carrier and Rider",
          "paragraph": "Add one clear photo per subject. Image 1 is the carrier standing underneath in the opening pose. Image 2 is the rider seated on their shoulders. Both inputs are required, and their identities stay assigned to those roles through the flip."
        },
        {
          "heading": "2. Choose Resolution and Review the Price",
          "paragraph": "Select 480P, 720P or 1080P. Generation follows the approximately 8.64-second vertical source, with pricing based on the nine-second tier. Review the quote and required photo permissions before starting."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Submit the photos through the existing generation flow. Check both subjects, the overlapping limbs and the final pose when the video is ready, then use the authorized preview and download controls. No physical lift is needed."
        }
      ]
    },
    {
      "heading": "Who Is the Carrier and Who Is the Rider?",
      "paragraphs": [
        "Image 1 defines the person supporting the pair at the beginning. Image 2 defines the person sitting above, whose body moves down in front. Photo order matters because it determines the roles rather than simply supplying two interchangeable appearances.",
        "The generation prompt keeps the uploaded subjects recognizable and excludes the reference performers’ identities. Use two distinct, unobstructed images so the model has enough information about each person’s hair, clothing and proportions."
      ]
    },
    {
      "heading": "Preview the I’m the One Shoulder Flip",
      "paragraphs": [
        "The three uploaded examples show the opening carry, movement and landing in different finished clips. Their measured lengths are approximately 8.88, 6.72 and 8.64 seconds. They demonstrate the effect without offering three generation versions.",
        "All submissions use the single configured vertical reference. Playing another display example does not change the reference, resolution, role assignment or price."
      ]
    },
    {
      "heading": "Shoulder Carry Video Specifications and Credits",
      "paragraphs": [
        "The generation follows an approximately 8.64-second 9:16 reference using NanoAPI Genjutsu 1.0. The nine-second tier costs 60 Credits at 480P, 150 Credits at 720P or 420 Credits at 1080P. The displayed quote and server reservation use the same pricing source.",
        "The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement flow. It does not also spend Credits for that job. Credits generation requires an account, while the guest purchase flow remains available through One-Time Pass."
      ]
    },
    {
      "heading": "What Photos Work Best for the Shoulder Carry Trend?",
      "paragraphs": [
        "Use JPG, PNG or WEBP files up to 5 MB each. Choose one subject per photo with even lighting, visible features and enough body or outfit detail to distinguish the carrier from the rider. A face-only close-up provides less guidance for clothing and body shape.",
        "Avoid heavy filters, hidden faces, crowded group pictures and objects covering the subject. You do not need a real shoulder-carry photograph: the reference supplies the action, while the two uploads guide the appearances."
      ]
    },
    {
      "heading": "Review Your Partner Video Before Sharing",
      "paragraphs": [
        "Check the entire result for merged limbs, identity drift and unstable body contact. The shoulder illusion involves overlapping bodies, so some photos may produce less consistent results. AI generation does not guarantee an exact match to a display example.",
        "Use photos and likenesses you have permission to process. Check soundtrack rights and the destination platform’s AI disclosure rules before posting. For a different two-person scene, compare First Time in a Fancy Cafe AI or Jisoo Addicted Dance AI."
      ]
    }
  ],
  "faqHeading": "Shoulder Carry AI FAQ",
  "faqs": [
    {
      "question": "What is the I’m the One shoulder carry trend?",
      "answer": "It is a two-person visual illusion that starts with a rider on a carrier’s shoulders. During the flip, the rider moves down in front and the final pose combines the two bodies into a playful single-figure effect."
    },
    {
      "question": "How many photos are required?",
      "answer": "Two separate photos are required. Upload the carrier as Image 1 and the rider as Image 2. One-photo generation is not offered for this template."
    },
    {
      "question": "Do I have to perform the lift myself?",
      "answer": "No. Upload suitable subject photos; the configured reference guides the carry and flip. You do not need to physically lift anyone or record a stunt."
    },
    {
      "question": "Can I choose between the three example videos?",
      "answer": "The three videos are display examples only. All generation requests use the single configured approximately 8.64-second vertical reference, not whichever example you last played."
    },
    {
      "question": "What are the output specifications and price?",
      "answer": "Generation follows the approximately 8.64-second 9:16 reference. The nine-second tier costs 60 / 150 / 420 Credits at 480P / 720P / 1080P. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately."
    },
    {
      "question": "Will the result include the original performers or exact soundtrack?",
      "answer": "The prompt uses the uploaded subjects and does not ask to retain the reference performers’ identities. Exact appearance, motion and soundtrack reproduction are not guaranteed. Check the finished video and any music rights before sharing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I share the result commercially?",
      "answer": "You must have permission for the uploaded photos, likenesses and any third-party material. Review the finished output, applicable service terms and platform rules. FaceOnTrend does not grant rights to music or other protected content."
    }
  ]
},
  "vossi-bop-ai": {
  "heading": "What Is the Vossi Bop AI Video Trend?",
  "paragraphs": [
    "Vossi Bop AI brings your photo into a solo rap-and-dance performance on a London bridge. The routine combines walking, turns, shoulder movement, claps and arm gestures while the camera follows the performer against the city skyline. FaceOnTrend uses the uploaded performance reference for the scene, motion and timing. Your single photo identifies the main subject throughout the sequence, including front, side and rear views. You do not need to travel to the location, record the choreography yourself or write a scene prompt.",
    "This FaceOnTrend version follows a twenty-one-second horizontal reference. The page also displays three uploaded examples of different lengths and framing. They help you inspect the style but do not change the source or create extra duration options. Choose 480P, 720P or 1080P, review the Credits quote and complete the required photo permissions before generating. The model is asked to preserve your subject’s recognizable features and appearance rather than the source performer’s identity. Results can still vary, particularly during turns and fast gestures. For more solo or group movement, explore Dame Hombro AI, Jisoo Addicted Dance AI or Toc Toc Dance AI."
  ],
  "aliases": [
    "Vossi Bop AI dance",
    "Vossi Bop bridge video",
    "Vossi Bop AI trend"
  ],
  "sections": [
    {
      "heading": "How to Make a Vossi Bop AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Performer Photo",
          "paragraph": "Use one clear, authorized JPG, PNG or WEBP image up to 5 MB. The subject should be recognizable, well lit and unobstructed. A photo showing hairstyle, clothing and body proportions gives more visual guidance for the turns and walking sequence."
        },
        {
          "heading": "2. Review Resolution and Price",
          "paragraph": "Choose 480P, 720P or 1080P for the twenty-one-second reference. NanoAPI Genjutsu 1.0 uses the configured source and performance prompt. Review the Credits quote or available One-Time Pass, then complete the authorization statements before submitting."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "Inspect the finished subject through the walk, turns and arm gestures. Check identity consistency from every visible angle and review any soundtrack before sharing. Rendering time depends on the provider and queue and is separate from the video duration."
        }
      ]
    },
    {
      "heading": "What Happens in the Vossi Bop Bridge Video?",
      "subsections": [
        {
          "heading": "The Walk and Turn",
          "paragraph": "The solo performer walks along the bridge and turns toward or away from the camera. The source guides the route, framing, skyline and natural light. Your photo guides the subject’s recognizable appearance throughout those changes of angle."
        },
        {
          "heading": "Shoulder and Arm Movements",
          "paragraph": "Shoulder gestures, chest-level arm movements and claps carry the performance. The prompt asks for coherent hands, stable body proportions and the reference rhythm without introducing a different stunt or unrelated scene."
        },
        {
          "heading": "The Continuing Camera Movement",
          "paragraph": "The camera follows the performer through the bridge setting rather than presenting a slideshow. Review the transitions between front, side and back views, where the model has less appearance information from a single uploaded image."
        }
      ]
    },
    {
      "heading": "Three Examples and One Generation Reference",
      "paragraphs": [
        "The homepage card uses the first uploaded example. The detail page displays all three: approximately 21.85 seconds, 22.08 seconds and 9.07 seconds. The first is horizontal, while the other two are portrait clips. These are display examples, not selectable generation versions.",
        "Every generation on this page uses the configured VossiBopreference clip, which is exactly twenty-one seconds in a 16:9 container. Watching a different example does not change that reference, duration or price. Original uploaded files are kept intact."
      ]
    },
    {
      "heading": "Vossi Bop Output Specifications and Credits",
      "paragraphs": [
        "Motion-control output follows the twenty-one-second, 16:9 reference. Choose 480P, 720P or 1080P. At that tier the cost is 140, 350 or 980 Credits respectively, with the displayed quote and server charge using the same pricing table.",
        "The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement workflow. It does not also charge Credits for the same job. The shorter example is not a lower-cost nine-second generation option on this page."
      ]
    },
    {
      "heading": "What Photos Work Best for Vossi Bop AI?",
      "paragraphs": [
        "Use a sharp image showing one subject with visible features and even lighting. Hair and body proportions matter because the scene includes turns and rear views. Avoid crowded group photos, heavy filters and objects covering the subject. A fuller view gives more clothing guidance than a tight face crop.",
        "The prompt preserves the uploaded subject’s appearance rather than adding the source performer’s identity or distinctive outfit. Pets and illustrated subjects retain their own species and recognizable anatomy, with gestures adapted to their limbs; complex movements may not reproduce perfectly. Use only photos and likenesses you own or are authorized to use."
      ]
    },
    {
      "heading": "Review Your AI Performance Before Sharing",
      "paragraphs": [
        "Present the result as generated media, not a genuine recording of someone performing on the bridge. Check the soundtrack and any third-party rights before publishing, and follow the destination platform’s AI-labeling requirements. FaceOnTrend does not imply artist, broadcaster or platform endorsement.",
        "Review the entire video for identity drift, repeated performers, hand artifacts and unstable movement. For a different dance format, compare Hop Hop Hop AI or Chipmunks Dance AI. Each template keeps its own photo requirements, reference, duration and quote."
      ]
    }
  ],
  "faqHeading": "Vossi Bop AI FAQ",
  "faqs": [
    {
      "question": "What is the Vossi Bop AI video trend?",
      "answer": "It is a short bridge-performance format combining a solo subject, walking, turns and shoulder-led rap-and-dance gestures. FaceOnTrend follows the uploaded reference with the subject from your photo."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Upload one photo of the main performer. Use a clear, authorized JPG, PNG or WEBP image up to 5 MB. The scene and movement are already configured."
    },
    {
      "question": "Do the three examples select different generation versions?",
      "answer": "No. They are display examples of approximately 21.85, 22.08 and 9.07 seconds. All generations on this page use the single configured twenty-one-second reference."
    },
    {
      "question": "How long is the generated video and what is its frame?",
      "answer": "Generation follows the twenty-one-second reference in its 16:9 frame. The portrait examples do not change the output configuration into a vertical or nine-second option."
    },
    {
      "question": "How much does Vossi Bop AI cost?",
      "answer": "The twenty-one-second tier costs 140 Credits at 480P, 350 at 720P or 980 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately from the Credits wallet."
    },
    {
      "question": "Will my result exactly match an example?",
      "answer": "No exact match is promised. The source guides movement and scene timing, while your photo guides the subject. Check likeness, hairstyle, hands and clothing through the turns before sharing."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I post the video on social platforms?",
      "answer": "Use authorized photos and likenesses, check the finished output and soundtrack rights, and follow platform AI-labeling rules. FaceOnTrend is not affiliated with the artists, platforms or creators associated with the trend."
    }
  ]
},
  "fish-cutting-meme-ai": {
  "heading": "What Is the Fish Cutting Meme AI Trend?",
  "paragraphs": [
    "The Fish Cutting Meme turns an oversized kitchen task into a short visual joke. A single cook stands behind a counter with a giant fish and works through a repeated chopping motion. The humor comes from the exaggerated precision, scale and rhythm rather than a complicated story. The format is also discussed as the precise entries meme, connecting an orderly cutting sequence with captions about perfect timing. On FaceOnTrend, your uploaded photo identifies the cook, while the configured reference guides the movement, kitchen and camera. No filming or manual animation is required.",
    "This page uses the material uploaded for FaceOnTrend rather than the reference website’s ten-second version. The configured clip measures approximately 6.56 seconds, with a seven-second pricing tier. It keeps a horizontal 16:9 video container and the portrait action with black side bars inside it. Three display examples show the same type of routine with different subjects, while generation uses one configured reference and one uploaded photo. Choose 480P, 720P or 1080P, review the quote and complete the photo permissions before submitting. Review the finished subject, hands and fish sections before sharing, because AI results can vary. For other short visual jokes, explore Coffee Making AI, My Ride Is Here AI or Bicep Heart AI."
  ],
  "aliases": [
    "Precise entries meme",
    "Giant fish cutting meme",
    "How my trading entries be precise",
    "Fish chopping meme"
  ],
  "sections": [
    {
      "heading": "How to Make a Fish Cutting Meme AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Subject Photo",
          "paragraph": "Choose a clear, authorized JPG, PNG or WEBP photo up to 5 MB. Use one intended subject with unobstructed features and enough body visible to guide appearance. A person, pet or illustrated character can be the subject, with motion adapted to its anatomy."
        },
        {
          "heading": "2. Choose Resolution and Review the Cost",
          "paragraph": "Select 480P, 720P or 1080P. The kitchen routine and action prompt are already configured through NanoAPI Genjutsu 1.0. Check the Credits quote or available One-Time Pass before proceeding, then complete the required authorization statements."
        },
        {
          "heading": "3. Generate and Review the Kitchen Routine",
          "paragraph": "Watch the subject, chopping gestures and fish sections throughout the result. The three examples are display clips, not separate selectable generation references. Download the completed video after reviewing it; processing time depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "What Happens in the Giant Fish Cutting Video?",
      "paragraphs": [
        "The uploaded source places one subject behind a kitchen counter with an oversized fish. The subject repeats a hand-led chopping motion while the camera stays in front of the counter. The prompt follows that actual source action instead of inventing a different tool, stunt or scene.",
        "Your photo guides the cook’s recognizable appearance, clothing or markings. The reference supplies scene layout, movement and timing. The model is instructed not to retain the original performer’s identity or add unrelated people, logos or extra cuts. Captions are off by default; the optional POV text setting asks the AI to include your chosen dinner caption."
      ]
    },
    {
      "heading": "Three Examples, One Configured Reference",
      "paragraphs": [
        "The page displays FishCutting1, FishCutting2 and FishCutting3 as examples. They range from approximately 6.56 to 6.68 seconds and show different subjects performing a similar kitchen gag. Viewing another example does not silently change the reference used for your generation.",
        "The configured FishCutting reference matches the first display clip and measures approximately 6.56 seconds. The original R2 files are preserved. The result follows the source framing, including the side bars around its portrait action."
      ]
    },
    {
      "heading": "Fish Cutting Meme Duration, Resolution and Credits",
      "paragraphs": [
        "Motion-control output follows the approximately 6.56-second source. FaceOnTrend uses the seven-second resolution tier: 47 Credits for 480P, 117 for 720P and 327 for 1080P. The displayed quote and server charge use the same pricing table.",
        "The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement workflow. It does not also charge Credits for the same job. Video duration describes the result, not the time the provider needs to render it."
      ]
    },
    {
      "heading": "What Photos Work Best for the Fish Cutting Meme?",
      "paragraphs": [
        "Use a sharp image in even light, with one subject facing the camera or in a clear three-quarter view. A fuller body view supplies clothing and proportion details that a tight face crop cannot. Avoid heavy filters, crowded group photos and features hidden behind objects.",
        "Pets and illustrated subjects should keep their own species, markings and recognizable features. The prompt asks for gestures adapted to their anatomy rather than a new human identity. Review limbs, hand contact, the fish and the counter carefully, especially during fast movement."
      ]
    },
    {
      "heading": "Share the Joke Without Misrepresenting the Video",
      "paragraphs": [
        "Present the result as an AI-created kitchen gag rather than real footage of someone performing it. Check that you have permission to use the uploaded subject and any soundtrack before publishing, and follow the destination platform’s AI-labeling rules.",
        "The precise entries caption is a meme reference, not trading advice or a promise about financial results. You can optionally enable POV text, enter a subject and choose he’d or she’d for “POV: [subject] said he’d/she’d handle dinner.” Leave the setting off to generate without added text. AI-generated spelling and placement can vary. Compare Coffee Making AI for another kitchen scene or Closing Door Prank AI for a different visual joke."
      ]
    }
  ],
  "faqHeading": "Fish Cutting Meme AI FAQ",
  "faqs": [
    {
      "question": "What is the Fish Cutting Meme?",
      "answer": "It is a short visual joke about a cook chopping a giant fish with exaggerated precision. FaceOnTrend uses the uploaded kitchen reference and your photo to generate a new version of that routine."
    },
    {
      "question": "How many photos do I upload?",
      "answer": "Upload one photo of the single cook. Use a clear, authorized JPG, PNG or WEBP image up to 5 MB. You do not need a separate photo of the kitchen or fish."
    },
    {
      "question": "Can I use a pet or illustrated character?",
      "answer": "The prompt supports uploaded pets, animals and illustrated subjects while preserving their species and recognizable features. Gestures are adapted to their anatomy, and the finished result should be reviewed for errors."
    },
    {
      "question": "Do the three examples change my generation reference?",
      "answer": "No. The three display clips are examples only. Generation uses the configured FishCuttingreference file and your uploaded photo, regardless of which example you watch."
    },
    {
      "question": "How long is the video and what is its frame?",
      "answer": "The configured source is approximately 6.56 seconds. It uses a 16:9 container with portrait action and side bars. Generation follows that framing, and pricing uses the seven-second tier."
    },
    {
      "question": "How much does the Fish Cutting Meme cost?",
      "answer": "The seven-second tier costs 47 Credits at 480P, 117 at 720P or 327 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately from the Credits wallet."
    },
    {
      "question": "Are Credits returned if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Will the result look exactly like the example?",
      "answer": "No exact match is guaranteed. The reference guides action and scene timing, while the photo guides your subject. Check identity, limbs, chopping gestures, fish sections and sound before sharing."
    }
  ]
},
  "tiny-desk-ai": {
  "heading": "What Is the Outstanding Tiny Desk AI Trend?",
  "paragraphs": [
    "Outstanding Tiny Desk AI brings your photos into an intimate band-performance scene. The format combines a featured lead singer, keyboard playing, saxophone moments and two backing singers, with camera cuts between individual performers and the group. FaceOnTrend uses the uploaded performance reference to guide gestures, instrument movement and timing. You cast the lead from one required photo and decide whether to add your own subjects to any of the four optional band seats. You do not need to record a performance, write a scene prompt or assemble an editing timeline.",
    "Each upload stays attached to its named role rather than shifting to the next available seat. Lead controls the main singer in the solo close-ups; Keys controls the keyboard player; Sax controls the saxophone player; Back left and Back right identify the backing singers as seen by the viewer. Leave any optional seat empty to use a new fictional AI musician, not an original source performer. The clip is approximately nineteen seconds in vertical 9:16 framing. Choose your resolution, review the Credits quote and complete the required permissions before generating. Check every cast member and instrument in the finished result, because AI likeness and movement can vary. For another group performance, explore Burning Bridges AI or Jisoo Addicted Dance AI."
  ],
  "aliases": [
    "Outstanding Tiny Desk AI",
    "Tiny Desk AI band video",
    "Tiny Desk concert meme"
  ],
  "sections": [
    {
      "heading": "How to Make Your Tiny Desk AI Video",
      "subsections": [
        {
          "heading": "1. Cast the Lead and Band Seats",
          "paragraph": "Upload a clear Lead photo, then optionally add Keys, Sax, Back left and Back right photos. Each field keeps its own role even when earlier optional fields are empty. Use one intended subject per image and select photos you are authorized to use."
        },
        {
          "heading": "2. Choose Resolution and Review the Quote",
          "paragraph": "Choose 480P, 720P or 1080P for the nineteen-second tier. The reference and scene instructions are configured already. Review the Credits cost or available One-Time Pass and confirm all photo authorizations before generating."
        },
        {
          "heading": "3. Review and Download the Band Performance",
          "paragraph": "Watch the full result, including the lead close-ups, keyboard, saxophone and group shots. Check whether every uploaded subject appears in the intended role and review any generated musician or audio before sharing. Processing time depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "Five Fixed Roles for Your Tiny Desk Band",
      "subsections": [
        {
          "heading": "Lead: Required Main Singer",
          "paragraph": "The Lead photo identifies the main singer in the solo close-ups, including expressions and performance gestures. This photo is required whether you are casting only yourself or a full five-subject lineup."
        },
        {
          "heading": "Keys and Sax: Optional Instrument Players",
          "paragraph": "Keys is the keyboard player in the front band shot. Sax is the musician in the saxophone close-up. Upload either, both or neither. Leaving Keys empty while adding Sax does not turn the sax photo into the keyboard player."
        },
        {
          "heading": "Back Left and Back Right: Optional Backing Singers",
          "paragraph": "Left and right are from the viewer’s perspective in the group shot. These fields identify the two back-row singers. Choose either seat independently; the other becomes a fictional AI musician if left empty."
        }
      ]
    },
    {
      "heading": "What Happens When You Upload Only One Photo?",
      "paragraphs": [
        "The uploaded subject performs as the lead singer. The remaining four seats use distinct fictional AI musicians. The prompt excludes original source faces, recognizable costumes and team insignia unless independently shown in an uploaded photo.",
        "With two to four uploads, each selected seat uses its own photo and only the unselected seats are AI-generated. With five uploads, all five band roles use your subjects. The model is instructed not to duplicate one subject into another seat or move identities between roles. Review the result because these instructions are not a guarantee of perfect role fidelity."
      ]
    },
    {
      "heading": "Tiny Desk Output Specifications and Credits",
      "paragraphs": [
        "The uploaded performance measures approximately 19.06 seconds and uses a vertical 9:16 frame. Motion-control generation follows that reference; FaceOnTrend quotes the nineteen-second tier. Photo count does not add a surcharge to that resolution tier.",
        "The tier costs 127 Credits at 480P, 317 at 720P or 887 at 1080P. The $9.99 One-Time Pass covers one selected template generation at 720P at the template’s shortest available duration through its separate entitlement workflow. The quote shown before submission comes from the same server-owned pricing table used for charging."
      ]
    },
    {
      "heading": "Photo Tips for Lead, Keys, Sax and Backing Singers",
      "paragraphs": [
        "Use sharp, well-lit images with visible features and one subject per photo. A chest-up or fuller view provides useful clothing and proportion information. Avoid crowded group shots, heavy filters, strong shadows and objects covering important features.",
        "Only use photos and likenesses you own or have permission to use. Existing safety checks apply to every image. Pets or illustrated characters keep their own appearance and species, with actions adapted to their anatomy. Complex instrument contact and fast gestures still require careful review."
      ]
    },
    {
      "heading": "Review Your Tiny Desk Parody Before Sharing",
      "paragraphs": [
        "This is an AI-generated band scene, not an official concert or evidence of a real musical performance. FaceOnTrend is not affiliated with NPR, Tiny Desk, Charlie Wilson, The Gap Band or other people and organizations associated with the trend.",
        "Check the soundtrack and your rights before publishing, and follow platform requirements for labeling AI-generated media. This page does not provide the reference site’s free-preview service, subscription offers or retention promises. Use FaceOnTrend’s displayed purchase and storage terms. For a different cast format, compare Dame Hombro AI or Chipmunks Dance AI."
      ]
    }
  ],
  "faqHeading": "Tiny Desk AI FAQ",
  "faqs": [
    {
      "question": "How many photos can I upload?",
      "answer": "Upload one to five photos. Lead is required. Keys, Sax, Back left and Back right are optional fixed roles."
    },
    {
      "question": "Can I use only a lead photo?",
      "answer": "Yes. Your subject performs as the lead, while all four optional band seats become distinct fictional AI musicians rather than the original source performers."
    },
    {
      "question": "Can I add Sax without adding Keys?",
      "answer": "Yes. Each upload is bound to its named role. A Sax photo still controls the saxophone player when Keys is empty; the keyboard seat uses a fictional AI musician."
    },
    {
      "question": "Which side is Back left?",
      "answer": "Back left and Back right are from the viewer’s perspective in the band shot. They identify the two back-row singers and are independent optional seats."
    },
    {
      "question": "How long is the Tiny Desk AI video?",
      "answer": "The uploaded source is approximately 19.06 seconds in vertical 9:16 framing. The output follows the reference, and the Credits quote uses the nineteen-second tier."
    },
    {
      "question": "Does adding more band photos cost more?",
      "answer": "No photo-count surcharge is added. The nineteen-second tier costs 127 Credits at 480P, 317 at 720P or 887 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Is this an official Tiny Desk concert?",
      "answer": "No. This is an independent AI parody template. Review the output, use authorized photos and soundtrack material, and follow platform AI-labeling requirements. No official artist or broadcaster endorsement is implied."
    }
  ]
},
  "dame-hombro-ai": {
  "heading": "What Is the Dame Hombro AI Dance Trend?",
  "paragraphs": [
    "Dame Hombro AI brings your photos into a short shoulder-led dance performance. The movement combines upper-body rhythm, hand gestures and playful reactions in a street setting. FaceOnTrend uses your uploaded reference to guide the choreography and camera, while the photos identify the performers in the new video. This version supports a solo, duo or trio: upload one main subject and optionally add two more. You do not need to film the movements yourself or write a scene prompt. Choose clear images of subjects you are authorized to use.",
    "Only uploaded subjects belong in the result. With one photo, the subject follows the foreground lead while both accompanying reference performers are omitted. With two photos, the prompt requests exactly two distinct subjects. Three photos create the full uploaded trio. No original reference identities or AI extras should fill unuploaded roles. The source measures approximately 15.04 seconds and keeps its original portrait framing; the quote uses the fifteen-second tier. Choose 480P, 720P or 1080P and review the cost before generating. AI results can vary, so check cast count, identity and movement before sharing. For other group routines, explore Toc Toc Dance AI, Chipmunks Dance AI or Jisoo Addicted Dance AI."
  ],
  "aliases": [
    "Dame Hombro dance",
    "Dame Hombro shoulder dance",
    "Dame Hombro AI trend"
  ],
  "sections": [
    {
      "heading": "How to Make a Dame Hombro AI Video",
      "subsections": [
        {
          "heading": "1. Add Your Performer Photos",
          "paragraph": "Upload Image 1 for the lead performer. Image 2 and Image 3 are optional additional subjects. Use one subject per image, with clear features and enough body visible to guide clothing and proportions. Supported images are JPG, PNG and WEBP, up to 5 MB each."
        },
        {
          "heading": "2. Review Resolution and Cost",
          "paragraph": "Choose 480P, 720P or 1080P and review the displayed Credits quote. The reference and shoulder-dance instructions are already configured. Complete the photo permissions before generating, or use the available One-Time Pass through its normal purchase flow."
        },
        {
          "heading": "3. Generate and Check the Cast",
          "paragraph": "Review the completed movement and every visible subject. A solo should contain one uploaded subject, a duo two and a trio three. The instructions exclude the original reference performers and extra people, but AI mistakes can still occur. Check the finished video before downloading or publishing."
        }
      ]
    },
    {
      "heading": "Solo, Duo and Trio: How the Photos Are Used",
      "paragraphs": [
        "Image 1 follows the foreground lead’s choreography. Additional images identify separate accompanying performers, with their own recognizable appearance. The uploaded photos guide identity and clothing; the reference supplies shoulder movement, gestures and camera timing.",
        "Uploading fewer than three photos does not keep the remaining source performers. Those roles are omitted, with no AI-generated crowd or duplicate uploaded subject filling the gap. Each subject should remain visually consistent across the full clip."
      ]
    },
    {
      "heading": "What Happens in the Dame Hombro Video?",
      "paragraphs": [
        "The source shows three performers moving their shoulders and hands together in front of a street shutter. The foreground lead carries the main action while the accompanying performers respond to the rhythm. The camera stays close enough to show expressions and upper-body gestures.",
        "The configured prompt follows that routine and setting with a new uploaded cast. It does not ask to preserve the original people or their distinctive outfits. A single-photo result uses only the lead action, while additional photos add accompanying choreography."
      ]
    },
    {
      "heading": "Dame Hombro Duration, Framing and Credits",
      "paragraphs": [
        "The uploaded reference is approximately 15.04 seconds long, with a 560×752 portrait frame. Motion-control generation follows that reference framing rather than promising a different crop. FaceOnTrend quotes the fifteen-second tier, separately from processing time.",
        "The tier costs 100 Credits at 480P, 250 at 720P or 700 at 1080P. Photo count does not change that resolution quote. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement workflow. Review the quote shown before submitting."
      ]
    },
    {
      "heading": "Photo Tips for the Shoulder Dance",
      "paragraphs": [
        "Choose a sharp image with unobstructed features and even light. A full or partial body view gives the model more information about clothing and proportions than a tightly cropped face. Avoid crowded group shots, heavy filters and strong shadows across the subject.",
        "Use images and likenesses you own or have permission to use. Uploaded animals or illustrated characters keep their species and recognizable features, with movement adapted to their anatomy. Fast hands, identity consistency and the requested cast count still need careful review in the result."
      ]
    },
    {
      "heading": "Sharing Your Dame Hombro AI Video",
      "paragraphs": [
        "Review the output as AI-generated media rather than genuine footage of someone performing. Check any soundtrack and other rights before publishing, and use the destination platform’s AI disclosures where required. FaceOnTrend does not grant rights to third-party songs, artists, names or likenesses.",
        "The reference site describes a different freestyle source and its own payment options. This FaceOnTrend page uses your uploaded shoulder-dance clip and the specifications shown here. For another gesture routine, explore Bicep Heart AI; each template keeps its own cast rules and pricing."
      ]
    }
  ],
  "faqHeading": "Dame Hombro AI FAQ",
  "faqs": [
    {
      "question": "How many photos does Dame Hombro AI use?",
      "answer": "Upload one to three photos. Image 1 is the lead; Image 2 and Image 3 are optional additional performers. Use a separate image for each intended subject."
    },
    {
      "question": "What happens if I upload only one or two photos?",
      "answer": "The prompt requests exactly the uploaded number of subjects. Unuploaded source roles are omitted, not kept as original performers and not filled with AI extras."
    },
    {
      "question": "Do the original video people appear in the result?",
      "answer": "The configured instructions explicitly exclude original source identities and distinctive outfits unless independently shown in an uploaded photo. AI can still make mistakes, so review the generated result before sharing."
    },
    {
      "question": "Do I need to film the dance or write a prompt?",
      "answer": "No. Your photos identify the subjects. The configured reference and prompt guide the shoulder choreography, gestures and camera timing through NanoAPI Genjutsu 1.0."
    },
    {
      "question": "How long is the video and what is its frame?",
      "answer": "The source measures approximately 15.04 seconds in a 560×752 portrait frame. Generated motion follows the reference framing, and pricing uses the fifteen-second tier."
    },
    {
      "question": "How much does Dame Hombro cost?",
      "answer": "The fifteen-second tier costs 100 Credits at 480P, 250 at 720P or 700 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately from the Credits wallet."
    },
    {
      "question": "Are Credits returned if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery workflow. Payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I post my Dame Hombro video?",
      "answer": "Use authorized photos and likenesses, review the finished video and any soundtrack rights, and follow the platform’s AI-labeling rules. FaceOnTrend is not affiliated with the source performers or music rights holders."
    }
  ]
},
  "burning-bridges-ai": {
  "heading": "What Is Burning Bridges AI?",
  "paragraphs": [
    "Burning Bridges AI creates an ensemble performance guided by your photos and an uploaded choreography reference. The reference supplies the gestures, rhythm, room layout, camera movement and approximate cast size. Your photos define the recognizable subjects in the new scene, while AI-generated extras complete the group. This FaceOnTrend format does not retain the original video characters, masks or superhero identities. The goal is a new cast performing familiar movements, rather than a copy of the original performers. Upload one to five photos, with one intended subject in each image.",
    "With one photo, your subject follows the foreground lead’s choreography and everyone else is a new AI-generated performer. With several photos, their stage positions are chosen freely rather than assigned to fixed left or right slots. The model still adds background performers so the scene is not limited to your uploaded cast. The source is approximately 28.83 seconds long in a horizontal 16:9 frame, and pricing uses the twenty-nine-second tier. Choose 480P, 720P or 1080P, review the quote and complete the photo permissions before submitting. For different group performances, explore Toc Toc Dance AI, Chipmunks Dance AI or Jisoo Addicted Dance AI."
  ],
  "aliases": [
    "Burning Bridges ensemble video",
    "AI cast performance",
    "Photo-guided group choreography"
  ],
  "sections": [
    {
      "heading": "How to Create a Burning Bridges AI Video",
      "subsections": [
        {
          "heading": "1. Upload One to Five Photos",
          "paragraph": "Use one clear, authorized photo per intended subject. JPG, PNG and WEBP files up to 5 MB each are supported. Select the photos together when adding a cast. Full-body photos give more guidance for outfits and proportions than tight face crops."
        },
        {
          "heading": "2. Review Your Cast and Output Settings",
          "paragraph": "One uploaded subject performs the foreground lead choreography. With multiple subjects, the model chooses their positions without a fixed photo-to-position mapping. AI-created extras complete the ensemble in either case. Choose a resolution and review the Credits quote or available One-Time Pass."
        },
        {
          "heading": "3. Generate and Review the Performance",
          "paragraph": "NanoAPI Genjutsu 1.0 uses the configured reference and cast instructions. Review every uploaded subject, background performer and fast-moving gesture in the finished video. Identity, placement and choreography can vary; the configured instructions do not guarantee a perfect match."
        }
      ]
    },
    {
      "heading": "How Uploaded Photos Become the Cast",
      "paragraphs": [
        "A single photo is assigned the movements of the foreground lead demonstrated by Deadpool in the reference. Only the action role is used: the source character, red-and-black mask and recognizable costume are excluded. The uploaded subject keeps its own recognizable features, clothing or markings.",
        "With two to five photos, each image defines a distinct cast member. Positions are not fixed to image numbers; the model arranges the group and assigns movements naturally. Subjects should stay consistent across shots rather than moving between identities. Do not include the same subject repeatedly unless you intend that ambiguity."
      ]
    },
    {
      "heading": "AI Extras and the Original Reference Cast",
      "paragraphs": [
        "The remaining ensemble is filled with distinct AI-created extras. The prompt asks for approximately the reference cast size, not an exact headcount. Unuploaded roles are not left empty, and the model is instructed not to duplicate uploaded subjects to fill them.",
        "Original performers and recognizable source character costumes are excluded, including background roles. The reference guides movement and composition rather than cast identity. Check the actual result for residual source details before sharing; generation can still make mistakes."
      ]
    },
    {
      "heading": "Burning Bridges Duration, Resolution and Credits",
      "paragraphs": [
        "This uploaded source measures approximately 28.83 seconds and keeps its 16:9 frame. Motion-control generation follows the source length, while FaceOnTrend uses the twenty-nine-second pricing tier. Output length is separate from processing time, which depends on the provider queue.",
        "At this tier, 480P costs 193 Credits, 720P costs 483 Credits and 1080P costs 1353 Credits. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement workflow, without a duration surcharge. The selected quote is shown before submission."
      ]
    },
    {
      "heading": "Preparing Photos for a Group Performance",
      "paragraphs": [
        "Give each subject a separate, sharp image with visible features and enough body information to guide the movement. Keep lighting even and avoid obstructed faces, crowded compositions or heavy filters. Photos showing clothing help the model distinguish the uploaded cast from generated extras.",
        "You must have permission to use every photo and depicted likeness. Existing safety checks still apply. Pets and illustrated subjects retain their own appearance and species-appropriate anatomy, though complex ensemble movement requires careful review. FaceOnTrend does not grant rights to protected characters, costumes or music."
      ]
    },
    {
      "heading": "Review and Share Your Generated Ensemble",
      "paragraphs": [
        "Watch the full result for missing cast members, repeated identities, unwanted source characters and inconsistent hands or gestures. Review the audio before publishing and use only material you have rights to share. Label AI-generated media as required by the destination platform.",
        "For a smaller cast, compare the photo requirements of Toc Toc Dance AI or Jisoo Addicted Dance AI. Each template has its own choreography, cast rules and pricing; the extra-performer rule on this page does not change those other formats."
      ]
    }
  ],
  "faqHeading": "Burning Bridges AI FAQ",
  "faqs": [
    {
      "question": "How many photos can I upload?",
      "answer": "Upload one to five photos, with one intended subject in each image. One photo follows the lead choreography; multiple photos become distinct cast members without fixed stage positions."
    },
    {
      "question": "What happens when I upload only one photo?",
      "answer": "Your subject performs the foreground lead movements demonstrated by Deadpool in the source. The source identity, mask and costume are excluded. All other performers are new AI-created extras."
    },
    {
      "question": "Are multiple photo positions fixed?",
      "answer": "No. The model chooses their positions freely and should keep each uploaded subject’s identity consistent across shots. Placement can vary between generations."
    },
    {
      "question": "Will the video contain only my uploaded subjects?",
      "answer": "No. AI-created extras fill the remaining ensemble so its overall size is approximately like the reference. The prompt excludes the original cast and asks not to clone uploaded subjects to fill the scene."
    },
    {
      "question": "How long is the Burning Bridges video?",
      "answer": "The uploaded source measures approximately 28.83 seconds in 16:9 framing. Generated movement follows that source, and the Credits quote uses the twenty-nine-second tier."
    },
    {
      "question": "What does Burning Bridges cost?",
      "answer": "The twenty-nine-second tier costs 193 Credits at 480P, 483 at 720P or 1353 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately from the Credits wallet."
    },
    {
      "question": "Does the reference control the cast identities?",
      "answer": "No. It guides actions, camera movement, room layout and approximate cast size. Uploaded photos define your cast, and the remaining performers are AI-created. Review the output because source details or identity errors can still occur."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and retry workflow. Payment refunds follow the Refund Policy."
    }
  ]
},
  "epic-dunk-ai": {
  "heading": "What Is the AI Dunk Video Trend?",
  "paragraphs": [
    "Epic Dunk AI turns a still photo into a short basketball performance. The sequence follows a player handling the ball, approaching the basket, gathering for a jump and finishing above the rim. The appeal is the contrast between a familiar subject and an unexpected athletic moment: you can make a playful highlight without filming a court session or attempting a dunk. FaceOnTrend uses the uploaded Epic Dunk reference to guide the movement, arena setting and camera sequence. Your single photo identifies the main ball handler throughout the action.",
    "The FaceOnTrend version uses NanoAPI Genjutsu 1.0 and the existing photo safety checks. Its reference is approximately 6.24 seconds long, and the quote uses the six-second pricing tier. Choose 480P, 720P or 1080P before generating. The source video is stored in a horizontal 16:9 frame with a portrait performance in the center; this page preserves that framing rather than promising a cropped vertical export. Check the displayed cost, complete the photo permissions and review the finished movement before sharing. For another lighthearted performance from a photo, explore Bicep Heart AI, Flamingo Float AI or My Ride Is Here AI."
  ],
  "aliases": [
    "AI dunk trend",
    "Epic dunk meme",
    "Basketball dunk AI",
    "One-photo dunk video"
  ],
  "sections": [
    {
      "heading": "How to Make an AI Dunk Video",
      "subsections": [
        {
          "heading": "1. Upload Your Subject Photo",
          "paragraph": "Choose one clear, authorized JPG, PNG or WEBP image up to 5 MB. A full-body image supplies more information about clothing, legs and shoes than a tight face crop. Keep the subject well lit and avoid groups or obstructed features."
        },
        {
          "heading": "2. Choose the Output Resolution",
          "paragraph": "Select 480P, 720P or 1080P. Review the Credits quote or choose the available One-Time Pass, then complete the required authorization checks. The reference and action prompt are already configured; no prompt writing or extra reference upload is required."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "After generation finishes, inspect the subject, ball, hands and basket contact. AI movement can contain imperfections, so review the result before sharing or editing it into a post. Processing time depends on the provider and queue, not just the length of the clip."
        }
      ]
    },
    {
      "heading": "What Happens in the Epic Dunk Video?",
      "subsections": [
        {
          "heading": "The Approach",
          "paragraph": "The ball handler advances across the basketball court while the camera follows the movement. The reference supplies the court setting, spectators and camera progression. Your photo guides the main subject’s recognizable appearance."
        },
        {
          "heading": "The Gather and Jump",
          "paragraph": "The subject brings the ball into position and takes off toward the basket. The prompt asks for consistent proportions, coherent limbs and a continuous ball path through the action, while following the uploaded reference timing."
        },
        {
          "heading": "The One-Handed Finish",
          "paragraph": "The camera follows the raised ball toward the hoop for the slam. This is a generated basketball scene, not evidence of an actual sporting performance. Review the rim contact and landing details that appear in your finished result."
        }
      ]
    },
    {
      "heading": "Epic Dunk Output Specifications and Credits",
      "paragraphs": [
        "The reference measures approximately 6.24 seconds. NanoAPI motion-control output follows the reference rather than an independently chosen runtime; FaceOnTrend prices this format at the six-second tier. The source retains its original 16:9 video frame and black side areas around the portrait action.",
        "At that tier, 480P costs 40 Credits, 720P costs 100 Credits and 1080P costs 280 Credits. The server uses the same quote shown in the generator. The $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration through its separate entitlement workflow. Resolution changes do not add new story scenes."
      ]
    },
    {
      "heading": "What Photos Work Best for an AI Basketball Dunk?",
      "paragraphs": [
        "A sharp, well-lit image showing one subject from head to shoes gives the model more useful appearance information. Avoid heavy filters, sunglasses covering key features, motion blur and busy group compositions. A face-only crop leaves body appearance and clothing details less defined.",
        "Use images and likenesses you own or have permission to use. The template can describe a playful non-human subject while preserving its species and adapting movement to its anatomy, but complex limbs and fast motion may require closer review. No exact likeness or physically perfect ball handling is guaranteed."
      ]
    },
    {
      "heading": "Sharing Your Generated Basketball Highlight",
      "paragraphs": [
        "Present the result as an AI-created clip. Do not describe it as genuine match footage or suggest that a league, athlete or team endorses it. Check any visible marks and the soundtrack before posting, and follow the destination platform’s rules for AI-generated media.",
        "If your post needs a portrait canvas, review the composition in your editor before cropping the horizontal file; important parts of the ball path or hoop can be cut off. FaceOnTrend keeps the uploaded framing rather than silently changing the reference."
      ]
    },
    {
      "heading": "More Photo-to-Video Ideas on FaceOnTrend",
      "paragraphs": [
        "Bicep Heart AI offers a smaller gesture-based performance, while Flamingo Float AI uses a playful floating scene. For another fast visual joke, try My Ride Is Here AI or Closing Door Prank AI. Each template has its own photo requirements, source material and Credits quote."
      ]
    }
  ],
  "faqHeading": "AI Dunk Video FAQ",
  "faqs": [
    {
      "question": "What is an AI dunk video?",
      "answer": "It is a generated basketball clip that animates the subject from a photo through a dunk sequence. FaceOnTrend uses the Epic Dunk reference for movement, court setting and camera timing."
    },
    {
      "question": "How many photos do I need?",
      "answer": "Upload one photo of the main subject. A clear full-body image provides more information about clothing and proportions. You do not need to upload the court, crowd or a second player."
    },
    {
      "question": "Do I need to write a prompt or upload a reference?",
      "answer": "No. The Epic Dunk action prompt and reference video are configured on this page. Your photo, chosen resolution and authorization confirmations are the inputs you provide."
    },
    {
      "question": "How long is the Epic Dunk output?",
      "answer": "The uploaded reference is approximately 6.24 seconds long and the generated motion follows that clip. Credits use the six-second tier. The stored reference has a 16:9 frame with portrait content in the center."
    },
    {
      "question": "What does this AI dunk video cost?",
      "answer": "The six-second tier costs 40 Credits at 480P, 100 at 720P or 280 at 1080P. The available $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration separately from the Credits wallet."
    },
    {
      "question": "Will the result look exactly like the example?",
      "answer": "The reference guides the scene and movement, but the result can vary. Check the subject’s features, clothing, limbs, ball path and basket contact before downloading or publishing."
    },
    {
      "question": "Are Credits returned if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses a separate entitlement and retry workflow; payment refunds follow the Refund Policy."
    },
    {
      "question": "Can I share the AI dunk video?",
      "answer": "Use photos and likenesses you are authorized to use, review the output and any soundtrack rights, and follow platform AI-labeling rules. FaceOnTrend does not grant rights to third-party names, music, characters, teams or logos."
    }
  ]
},
  "my-ride-is-here-ai": {
  "heading": "What Is the My Ride Is Here Broom Trend?",
  "paragraphs": [
    "My Ride Is Here turns ordinary street travel into a flying-broom joke. A rider treats a wooden broom as everyday transport, then breaks the rules of gravity in a scene filmed like a casual phone recording. FaceOnTrend offers two different storylines: Crash follows a broom rider along a suburban road toward a roadside billboard, while Car / Traffic Stop shows a hovering rider speaking with an officer before flying away. Choose the scene you want before uploading your photo. Each option uses one subject image, with the scene and camera described by its own configured prompt.",
    "This is photo-guided video generation with NanoAPI Seedance 2.5, not a reference-video edit. The uploaded examples help you choose a storyline but are not sent to the model. Crash generates a six-second scene; Car / Traffic Stop generates twelve seconds. Both outputs are vertical 9:16, with 480P, 720P and 1080P options. Review the selected version and its credit quote before generating. AI invents the movement and surroundings, so the result can differ from the example. For more short comedy ideas, explore Closing Door Prank AI or AI Arrest on FaceOnTrend."
  ],
  "aliases": [
    "Flying broom trend",
    "Broomstick trend",
    "Broom riding trend",
    "Witch broom trend",
    "My ride is here meme",
    "Broom crash"
  ],
  "sections": [
    {
      "heading": "How to Make a My Ride Is Here AI Video",
      "subsections": [
        {
          "heading": "1. Choose Your Scene and Upload One Photo",
          "paragraph": "Choose Crash or Car / Traffic Stop, then upload one clear, authorized JPG, PNG or WEBP image, up to 5 MB. A well-lit photo showing the subject’s face and body gives the model more appearance information than a tightly cropped face. Choose the version before adding your photo."
        },
        {
          "heading": "2. Review Duration, Resolution and Price",
          "paragraph": "Crash uses a six-second script; Car / Traffic Stop uses a twelve-second script. Select 480P, 720P or 1080P and review the quote. The One-Time Pass is also available at its fixed price, without a duration surcharge. Complete the photo permissions before submitting."
        },
        {
          "heading": "3. Generate, Review and Download",
          "paragraph": "NanoAPI Seedance 2.5 receives the photo and selected scene prompt without a reference clip. Review the finished subject, broom, limbs and camera movement before downloading. Processing time depends on the provider queue and is separate from the video’s output duration."
        }
      ]
    },
    {
      "heading": "Two Flying Broom Scenes: Crash and Car",
      "subsections": [
        {
          "heading": "Crash: A Six-Second Street Stunt",
          "paragraph": "The scene uses a single continuous phone-style take at dusk. The broom rider glides along a residential road, acknowledges the camera, then heads toward a sidewalk billboard for a playful crash ending. The prompt describes a fictional visual-effects stunt rather than instructions for performing a real stunt."
        },
        {
          "heading": "Car / Traffic Stop: A Twelve-Second Getaway",
          "paragraph": "The camera watches from inside a car as a broom rider hovers beside a police officer at an overcast suburban intersection. After the conversation and document check, the rider accelerates away. A second view through the windshield follows the flight down the open street."
        }
      ]
    },
    {
      "heading": "One Photo and a Prompt, Without a Reference Video",
      "paragraphs": [
        "The uploaded photo identifies the broom rider. The configured script supplies the clothing direction, environment, camera movement and action. Other scene characters, such as the officer, are described by the prompt and do not require another photo. There is no reference-video upload or motion-copying step in this workflow.",
        "The two examples are approximately 5.64 and 11.56 seconds long and stored in horizontal video containers. They are display examples only. The requested generated outputs are six and twelve seconds respectively, both in vertical 9:16. Exact framing and movement can vary between generated results."
      ]
    },
    {
      "heading": "My Ride Is Here Output Options and Credits",
      "paragraphs": [
        "Crash costs 40 Credits at 480P, 100 at 720P or 280 at 1080P for its six-second output. Car / Traffic Stop costs 80 Credits at 480P, 200 at 720P or 560 at 1080P for twelve seconds. The displayed quote and server charge use the same pricing table.",
        "The $9.99 One-Time Pass generates one selected version at 720P at the template’s shortest available duration without a duration surcharge. Credits are a shared wallet used across formats. Neither option guarantees that a generated result will match every detail of the sample or that a social post will reach a particular audience."
      ]
    },
    {
      "heading": "What Photos Work Best for the Flying Broom Trend?",
      "paragraphs": [
        "Use a sharp image of a single subject with unobstructed features and enough body visible to guide appearance. Avoid heavy filters, strong backlighting and crowded group photos. The model must animate a seated or hovering rider, so a face-only close-up provides less information about clothing and proportions.",
        "Use photos and likenesses you own or have permission to use. Uploads must pass the existing safety checks. Review anatomy, contact with the broom and the finish of the scene before publishing; avoid presenting the fictional flight as a real event."
      ]
    },
    {
      "heading": "Share Your Broom Video as a Short Comedy Clip",
      "paragraphs": [
        "The vertical output is suited to a short-video composition for TikTok, Reels or Shorts. Review the exported sound before posting and add only music you are permitted to use. A concise caption can set up the transport joke without claiming the flight is real. Use platform AI disclosures where required.",
        "For a different playful character performance, try Bicep Heart AI or Flamingo Float AI. Those formats use their own scene settings and prices; choosing another template starts its normal FaceOnTrend workflow."
      ]
    }
  ],
  "faqHeading": "My Ride Is Here AI FAQ",
  "faqs": [
    {
      "question": "What is the My Ride Is Here broom trend?",
      "answer": "It is a short-video joke in which a broom becomes a magical form of transport. FaceOnTrend provides a street-crash version and a traffic-stop version, each generated from one photo and its own scene prompt."
    },
    {
      "question": "How many photos do I upload?",
      "answer": "Upload one photo for the broom rider. The car, street, officer and other scene details come from the selected prompt; you do not need extra photos for them."
    },
    {
      "question": "Does this template use a reference video?",
      "answer": "No. NanoAPI Seedance 2.5 generates the scene from your photo and the configured prompt. The example videos are for previewing the two storylines and are not sent as reference clips."
    },
    {
      "question": "How long are Crash and Car / Traffic Stop?",
      "answer": "Crash requests a six-second output. Car / Traffic Stop requests twelve seconds. Both generated outputs use vertical 9:16 framing; example file lengths and framing are separate from generation settings."
    },
    {
      "question": "How many Credits does each version cost?",
      "answer": "Crash costs 40, 100 or 280 Credits at 480P, 720P or 1080P. Car / Traffic Stop costs 80, 200 or 560 Credits at the same resolutions. Review the quote before submitting."
    },
    {
      "question": "Can I use a One-Time Pass for either version?",
      "answer": "Yes. The $9.99 One-Time Pass covers one selected version at 720P at the template’s shortest available duration. Choose the scene you want before purchasing; the selected version stays attached to the order."
    },
    {
      "question": "Will my result match the example exactly?",
      "answer": "No exact match is promised. This is new video generation, so the scene, movement and appearance may differ from the example. A clear subject photo gives the model better visual guidance."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitively failed Credits task releases its reserved Credits through the existing failure flow. One-Time Pass uses its separate entitlement and recovery flow. Contact support for unresolved orders rather than repeatedly submitting new purchases."
    }
  ]
},
  "wassup-in-a-minute-ai": {
  "heading": "What Is the Wassup in a Minute AI Trend?",
  "paragraphs": [
    "Wassup in a Minute AI turns your photo into an illustrated character sway. The format combines a recognizable subject, an anime-style drawing and a small repeating rocking movement. FaceOnTrend offers four uploaded motion references with different poses and outfits: a standing cash pose, a seated bench pose, a leaning figure and a purple-outfit pose. Choose the one you want before uploading your photo. The selected reference guides the drawing treatment, scene and movement, while your image identifies the single main subject.",
    "The original four illustrated versions are short loops. A fifth outdoor trio version supports 1–3 role photos: Left, Center and Right. Upload at least one photo. Only uploaded subjects appear; empty roles and all source-video identities are absent. The trio reference is about 15 seconds in a 9:16 file and uses the 15-second pricing tier (100 / 250 / 700 Credits at 480P / 720P / 1080P). Its three examples are shown together below the version selector. The uploaded clips measure approximately 3.48 to 3.6 seconds and retain their original horizontal 16:9 frame with side bars around the illustration. The quote uses a four-second minimum pricing tier. Choose 480P, 720P or 1080P, review the cost and complete the photo permissions before generating. You do not need to draw the character, build animation keyframes or write a prompt. Review the finished likeness, clothing and movement before sharing, because AI results can vary. For another playful performance, explore Money Flex AI, Bicep Heart AI or Toc Toc Dance AI within FaceOnTrend."
  ],
  "aliases": [
    "Wassup been a minute trend",
    "In a minute wassup",
    "Wassup sway",
    "Wasala in a minute",
    "Atlanta Lock edit"
  ],
  "sections": [
    {
      "heading": "How to Make a Wassup in a Minute AI Video",
      "subsections": [
        {
          "heading": "1. Choose a Reference and Upload Your Photos",
          "paragraph": "Pick a solo illustration or the outdoor trio, then upload clear, authorized JPG, PNG or WEBP photos. Solo versions use one photo. For the trio, select any of the optional Left, Center and Right roles; at least one is required. Unfilled roles do not appear. Choosing another version changes the reference sent to the model. Each video uses one photo and one selected motion clip; you do not need to upload four people."
        },
        {
          "heading": "2. Choose a Resolution and Generate",
          "paragraph": "Select 480P, 720P or 1080P, review the quote and complete the authorization checks. Generate with account Credits or the available One-Time Pass. The scene prompt and reference are already configured through FaceOnTrend's NanoAPI workflow."
        },
        {
          "heading": "3. Preview and Download Your Character Loop",
          "paragraph": "Watch the completed illustration and movement before downloading. Check that the intended subject remains consistent and that hands, clothing and props look acceptable. Output length is separate from processing time, which depends on the provider and queue. Review the soundtrack and your usage permissions before publishing."
        }
      ]
    },
    {
      "heading": "Wassup in a Minute Reference Versions",
      "subsections": [
        {
          "heading": "Version 1: Standing With Cash",
          "paragraph": "The first uploaded clip shows a full-body illustrated figure with a cash prop and a gentle repeating sway. Use this version for the standing money-pose composition. Its reference is approximately 3.6 seconds long."
        },
        {
          "heading": "Version 2: Seated on a Bench",
          "paragraph": "The second reference follows a seated figure with a bench and bright shoes. It keeps a different body position from the standing examples. Its reference is also approximately 3.6 seconds long."
        },
        {
          "heading": "Version 3: Leaning Side Sway",
          "paragraph": "The third reference uses a leaning full-body figure and a small rocking movement. The pose and clothing follow this selected clip rather than the other versions. Its reference measures approximately 3.48 seconds."
        },
        {
          "heading": "Version 4: Purple Outfit Pose",
          "paragraph": "The fourth reference features a purple outfit and a single-leg pose. Choose it for that illustration and balance, with the model following its short movement. Its reference measures approximately 3.52 seconds."
        }
      ]
    },
    {
      "heading": "Your Photo as an Illustrated Wassup Character",
      "paragraphs": [
        "The uploaded photo identifies the subject, while the chosen reference guides the anime-style rendering, clothing design, pose and environment. A useful source image keeps the face or distinguishing features clear and includes some body context. The result is a generated illustration, so it will not preserve a photographic appearance pixel for pixel. The four versions each have their own composition; selecting the seated example should not send the standing clip to the model. One subject is requested throughout the loop, without additional characters or new scene cuts."
      ]
    },
    {
      "heading": "What Photo Works Best for Wassup in a Minute AI?",
      "paragraphs": [
        "Choose one sharp, evenly lit image with an identifiable subject and unobstructed features. A knees-up or full-body photo can provide more information about proportions than a tightly cropped face. Avoid heavy filters, blur and group shots with ambiguous subjects. The source background does not need to match the illustration. Account uploads support JPG, PNG and WEBP up to 5 MB per photo; the guest One-Time Pass form displays its smaller combined upload limit. Use only images, likenesses and other material you own or have permission to process."
      ]
    },
    {
      "heading": "Video Length, Format and Credits",
      "paragraphs": [
        "All four uploaded examples are approximately three and a half seconds long. They remain in their original 1920×1080, 16:9 reference frame, with side bars around the central illustration. NanoAPI's motion-control pricing has a four-second minimum, so the FaceOnTrend quote uses a four-second tier: 27 Credits at 480P, 67 Credits at 720P or 187 Credits at 1080P. The four references share these prices. A separate $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration in the selected version and does not add account Credits. Review the selected reference and resolution before continuing."
      ]
    },
    {
      "heading": "Share the Wassup Sway With Your Own Edit",
      "paragraphs": [
        "Review the actual downloaded video and its audio before posting to TikTok, Reels or Shorts. These references preserve a horizontal frame, so consider that composition when preparing a portrait social post. The soundtrack in a generated result can vary; buying a generation does not provide rights to third-party music. Follow the platform's requirements for AI-generated media and check the rights to your image, likeness and audio separately. Jisoo Addicted Dance and Chipmunks Dance AI offer different dance compositions if you want another format on FaceOnTrend."
      ]
    }
  ],
  "faqHeading": "Wassup in a Minute AI FAQ",
  "faqs": [
    {
      "question": "How many photos do I upload?",
      "answer": "Solo versions use one photo. The outdoor trio offers three optional positions: Left, Center and Right. Upload any 1–3 photos. Only your uploaded subjects appear; unfilled roles and original reference people do not appear."
    },
    {
      "question": "Which Wassup in a Minute versions can I choose?",
      "answer": "Choose one of the four illustrated solo versions or the outdoor trio for each generation. The standing cash pose, seated bench pose, leaning figure and purple outfit each use their corresponding reference file. The selected version stays bound to the generated task and any One-Time order."
    },
    {
      "question": "How long are these videos?",
      "answer": "The uploaded references measure approximately 3.6, 3.6, 3.48 and 3.52 seconds. The quote uses a four-second minimum pricing tier. The outdoor trio reference measures about 15 seconds and uses the 15-second pricing tier; its three show videos are demonstrations rather than alternative generation lengths."
    },
    {
      "question": "Is the output vertical?",
      "answer": "The original references use a horizontal 16:9 frame with side bars around the illustration. FaceOnTrend preserves that framing for the solo versions. The outdoor trio uses the uploaded 9:16 reference file. Available resolutions are 480P, 720P and 1080P."
    },
    {
      "question": "How much does a video cost?",
      "answer": "The four solo versions use the four-second pricing tier: 27 Credits at 480P, 67 Credits at 720P or 187 Credits at 1080P. The outdoor trio uses the 15-second tier: 100 / 250 / 700 Credits at 480P / 720P / 1080P. The separate One-Time Pass is $9.99 for one generation at 720P at the template’s shortest available duration and does not add account Credits."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitive failure returns reserved account Credits. The One-Time Pass uses a separate entitlement workflow that can restore the pass after a confirmed generation failure. A refund to the original payment method is separate and follows the Refund Policy."
    },
    {
      "question": "What happens to my uploaded photo?",
      "answer": sharedPrivacyGuidance
    },
    {
      "question": "Can I share or commercially use the result?",
      "answer": sharedRightsGuidance
    }
  ]
},
  "toc-toc-dance-ai": {
  "heading": "What Is the Toc Toc Dance AI Trend?",
  "paragraphs": [
    "Toc Toc Dance AI brings your own cast into a hopping doorway dance. Upload one to four photos, with each image identifying one dancer. The generation instructions request exactly that number of performers and omit unuploaded reference dancers rather than keeping extra characters. The supplied clip follows the group through an open door and toward the camera, with bouncing steps, raised knees and loose arm movements. Your photos define the cast, and the same subjects should remain recognizable when they appear again during the sequence.",
    "The configured NanoAPI workflow uses the uploaded reference for the setting, movement order and timing. You do not need to film an entrance, recruit a cast or write choreography instructions. Choose 480P, 720P or 1080P, review the Credit quote and complete the photo permissions. The reference is approximately 11.54 seconds long and uses a twelve-second pricing tier in a vertical 9:16 frame. Check the finished cast, outfits and hands before sharing, because AI output can vary. Jisoo Addicted Dance, Chipmunks Dance AI and Hop Hop Hop AI offer other dance formats on FaceOnTrend."
  ],
  "aliases": [
    "Toc Toc dance",
    "Toc Toc door dance",
    "Toc Toc trend",
    "Toc Toc entrance dance",
    "Jean Phil dance"
  ],
  "sections": [
    {
      "heading": "How to Make a Toc Toc Dance AI Video",
      "subsections": [
        {
          "heading": "1. Upload One to Four Photos",
          "paragraph": "Choose one clear, authorized image per intended dancer. Upload the photos in cast order: Image 1 identifies Dancer 1, Image 2 identifies Dancer 2, and so on. One uploaded photo requests one dancer only; you do not need to fill the remaining positions."
        },
        {
          "heading": "2. Choose Your Resolution and Generate",
          "paragraph": "Choose 480P, 720P or 1080P for the doorway dance, review the matching Credit quote and complete the authorization checks. Generate with account Credits or the available One-Time Pass. The motion reference and cast instructions are already configured."
        },
        {
          "heading": "3. Watch the Dance and Download",
          "paragraph": "Review the complete doorway sequence and check that only your intended cast appears. Look for extra figures, merged subjects and changes in appearance before downloading and sharing. The clip length is separate from generation time, which depends on the provider and queue."
        }
      ]
    },
    {
      "heading": "What Happens in the Toc Toc Door Dance?",
      "paragraphs": [
        "The reference begins at an open doorway and follows a group hopping and stepping into the room. Each intended dancer is assigned to one uploaded image, while the scene instructions follow the rhythm, entry sequence, camera framing and later appearances from the reference. The doorway and room remain the setting for this template. When fewer than four photos are supplied, the prompt omits the unuploaded performers rather than filling the original group with extra people."
      ]
    },
    {
      "heading": "Your Photos Set the Number of Toc Toc Dancers",
      "paragraphs": [
        "The server builds the dance-cast instructions from the number of uploaded photos. One photo requests one dancer, two photos request two, and up to four photos request four. Each subject should remain distinct throughout the doorway sequence. The instructions explicitly omit unuploaded reference performers, crowd extras and filler characters; they also prohibit duplicating one subject to fill the original group. Photo order defines the cast order. Generation can still vary, so inspect the actual output for extra figures, appearance drift or merged subjects before posting."
      ]
    },
    {
      "heading": "What Photo Works Best for Toc Toc Dance AI?",
      "paragraphs": [
        "Use a sharp image of one clearly identifiable subject in each photo, with even lighting and unobstructed features. A knees-up or fuller view provides more information about clothing and moving legs than a face-only crop. Avoid heavy filters, severe blur and group shots with ambiguous subjects. Different uploaded photos can have different backgrounds: the doorway reference supplies the scene. Account uploads support JPG, PNG and WEBP up to 5 MB per photo. The guest One-Time Pass form has a smaller combined upload limit shared across all selected photos. Use only images and likenesses you own or have permission to process."
      ]
    },
    {
      "heading": "Toc Toc Dance Video Length, Resolution and Pricing",
      "paragraphs": [
        "The uploaded demonstration and motion reference measure approximately 11.541 seconds, and FaceOnTrend uses the twelve-second tier for pricing. Account generation costs 80 Credits at 480P, 200 Credits at 720P or 560 Credits at 1080P. All tiers use a vertical 9:16 frame. Uploading up to four subject photos does not change the selected resolution price. The separate $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration; it does not add account Credits. Review the selected resolution and quote before continuing."
      ]
    },
    {
      "heading": "Share Your Toc Toc Dance on TikTok, Reels or Shorts",
      "paragraphs": [
        "The portrait frame is suited to vertical feeds. Review the downloaded video and its audio before posting, and follow the platform's requirements for AI-generated content. The supplied reference contains an audio track, but FaceOnTrend does not promise an identical soundtrack or a separate silent download for this template. If you add music in a social app, check its permitted uses separately. Buying a generation does not provide rights to another person's likeness or copyrighted audio. The configured reference workflow handles the scene; it does not establish an affiliation with the original dancers, creators or social platforms."
      ]
    }
  ],
  "faqHeading": "Toc Toc Dance AI FAQ",
  "faqs": [
    {
      "question": "How many photos can I upload for Toc Toc Dance AI?",
      "answer": "Upload one to four photos, with one intended dancer per image. Photo order defines Dancer 1 through Dancer 4. The server builds the prompt from the actual number of uploaded photos."
    },
    {
      "question": "Will the other reference dancers appear if I upload only one photo?",
      "answer": "The generation instructions request only your one uploaded subject. They explicitly omit all unuploaded reference dancers and prohibit filler characters or duplicated subjects. Review the generated result before sharing, since model output can vary."
    },
    {
      "question": "How long is the Toc Toc Dance video?",
      "answer": "The uploaded example and reference are approximately 11.541 seconds long. FaceOnTrend uses a twelve-second generation tier in a vertical 9:16 frame. This page uses the doorway dance reference."
    },
    {
      "question": "How much does a Toc Toc Dance video cost?",
      "answer": "The twelve-second tier costs 80 Credits at 480P, 200 Credits at 720P or 560 Credits at 1080P. Uploading one to four photos does not add a charge. The separate One-Time Pass costs $9.99."
    },
    {
      "question": "Can I buy one Toc Toc video without an account?",
      "answer": "When available, the $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration. It does not add account Credits. The order and result stay linked to the purchasing browser session. Buying and using account Credits requires sign-in."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitive failure returns reserved account Credits. The separate One-Time Pass workflow can restore the entitlement after a confirmed generation failure. A refund to the original payment method is separate and follows the Refund Policy."
    },
    {
      "question": "What happens to my uploaded photo?",
      "answer": sharedPrivacyGuidance
    },
    {
      "question": "Can I share or commercially use the dance video?",
      "answer": sharedRightsGuidance
    }
  ]
},
  "closing-door-prank-ai": {
  "heading": "What Is the Closing Door Prank AI Trend?",
  "paragraphs": [
    "Closing Door Prank AI turns a photo into a hallway comedy. The runner approaches an open doorway, the door holder starts closing it, and the surprise becomes part of the scene. FaceOnTrend's uploaded reference continues beyond the doorway moment into family reactions and closer views of the main subject. This version uses the complete reference, about twenty seconds long, rather than a shorter nine-second edit. One photo identifies the runner throughout the sequence, while the supporting people keep their reference roles.",
    "You do not need to film a physical prank, arrange a hallway or write instructions for each shot. Upload a clear, authorized image and choose 480P, 720P or 1080P for a vertical 9:16 result. The configured NanoAPI workflow supplies the motion reference and scene instructions. Review the quoted Credits cost before generating, or use the available One-Time Pass. Check the finished movement, expressions and interactions before sharing, because AI output can vary. For other everyday comedy scenes on FaceOnTrend, explore First Time at a Fancy Restaurant, First Time in a Fancy Cafe and Window Peeper."
  ],
  "aliases": [
    "Fake Closing Door Prank",
    "Close the Door Prank",
    "Door Closing Prank",
    "Fake Shutting Door Prank"
  ],
  "sections": [
    {
      "heading": "How to Make a Closing Door Prank AI Video",
      "subsections": [
        {
          "heading": "1. Upload the Runner's Photo",
          "paragraph": "Choose one clear JPG, PNG or WEBP image of the main subject. A front-facing image with useful clothing and body context can help the model keep their appearance recognizable during the movement. The uploaded photo represents the runner, not the person holding the door."
        },
        {
          "heading": "2. Choose a Resolution and Generate",
          "paragraph": "Select 480P, 720P or 1080P for this twenty-second version. Review the displayed Credits quote and complete the photo permissions. The reference and prompt are already configured, so you do not need a separate editing app or an account on another AI website."
        },
        {
          "heading": "3. Review the Whole Clip and Download",
          "paragraph": "Watch both the doorway scene and the later reactions before downloading. Check that the same subject remains recognizable across the changes in framing. The twenty-second output length does not describe queue or processing time; those depend on the model provider and current demand."
        }
      ]
    },
    {
      "heading": "What Happens in This Closing Door Prank Video?",
      "paragraphs": [
        "The first part follows the main subject moving from the corridor toward the door and arriving on the camera side. The later part includes reactions, interactions with the supporting people and close-up shots. Those later shots are part of the reference you are using on FaceOnTrend. The model is instructed to follow the supplied sequence, maintain the runner's appearance across shots and keep the interaction playful. Generated door movement, contact, hands and body positions can still vary, so review the final result carefully."
      ]
    },
    {
      "heading": "One Photo for the Runner, With the Reference Cast Around Them",
      "paragraphs": [
        "This template has one upload slot. Your image identifies the running subject, while the person at the door and the other supporting people remain part of the reference scene. It does not offer a separate couple mode, a second role upload or a background upload. Choose the image of the person or subject you intend to see throughout the full clip. If you want a different format with two uploaded roles, the End of Watch and Jisoo Addicted Dance pages explain their own photo positions and requirements."
      ]
    },
    {
      "heading": "What Photo Works Best for the Closing Door Prank?",
      "paragraphs": [
        "Use a sharp image with one clearly identifiable subject, even lighting and unobstructed features. A wider view can provide more clothing and body information than an extreme face crop, which matters when the subject moves through the doorway. Avoid heavy filters, blur and group photos that make the intended runner ambiguous. The uploaded background does not need to match the hallway: the reference supplies the setting and shot sequence. Account uploads support JPG, PNG and WEBP up to 5 MB per photo; the guest One-Time Pass form displays its smaller combined upload limit. Use only material and likenesses you have permission to process."
      ]
    },
    {
      "heading": "Closing Door Prank Video Length, Resolution and Pricing",
      "paragraphs": [
        "The supplied demonstration and motion reference measure approximately 19.967 seconds, so FaceOnTrend uses a twenty-second generation tier. The output frame is vertical 9:16. The shared pricing table charges 133 Credits at 480P, 333 Credits at 720P or 933 Credits at 1080P. A separate $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration without adding Credits to an account. The pass does not charge extra for this template's length. Both purchase methods are one-time payments rather than recurring subscriptions. The reference contains an audio track, but generated sound and motion are not guaranteed to be an exact copy."
      ]
    },
    {
      "heading": "A Generated Doorway Prank Without Staging a Real One",
      "paragraphs": [
        "The scene is made from a still image and a motion reference. There is no need to ask someone to run into a moving door for your source photo. The configured instructions avoid door impact, injury and additional dangerous actions. Review the result as an AI-generated scene, including how the subject moves and how other people interact with them. When posting to TikTok, Reels or Shorts, follow the platform's rules for AI-generated content and check the rights to the photo, likeness and any soundtrack. Buying a video does not grant permission to use another person's image or third-party audio."
      ]
    }
  ],
  "faqHeading": "Closing Door Prank AI FAQ",
  "faqs": [
    {
      "question": "How many photos does this Closing Door Prank template use?",
      "answer": "Upload one photo for the runner. The door holder and supporting people keep their roles in the supplied reference. This version does not have a second role or background upload."
    },
    {
      "question": "Is this the nine-second Closing Door Prank version?",
      "answer": "No. The uploaded FaceOnTrend reference and demonstration are approximately 19.967 seconds long. This page uses the complete twenty-second version, including the later reactions and close-ups."
    },
    {
      "question": "Do I need to film a prank or write a prompt?",
      "answer": "No. Upload an authorized photo of the subject. The configured reference guides the setting and movement, and FaceOnTrend sends the scene prompt through its existing NanoAPI workflow."
    },
    {
      "question": "Which resolutions and Credit prices are available?",
      "answer": "The twenty-second template costs 133 Credits at 480P, 333 Credits at 720P or 933 Credits at 1080P. All tiers use a vertical 9:16 frame, and the selected quote is shown before generation."
    },
    {
      "question": "Can I buy one video without an account?",
      "answer": "When available, the $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration. It does not add account Credits or charge extra for this template's duration. The order and result remain linked to the purchasing browser session."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitive failure returns reserved account Credits. The One-Time Pass has a separate entitlement workflow that can restore the pass after a confirmed generation failure. A refund to the original payment method is separate and follows the Refund Policy."
    },
    {
      "question": "What happens to my uploaded photo?",
      "answer": sharedPrivacyGuidance
    },
    {
      "question": "Can I share or commercially use the result?",
      "answer": sharedRightsGuidance
    }
  ]
},
  "bicep-heart-ai": {
  "heading": "What Is the Bicep Heart AI Trend?",
  "paragraphs": [
    "Bicep Heart AI turns one uploaded photo into a short flex-and-heart performance. The subject faces the camera, lifts an arm and brings the other hand into a heart-shaped gesture beside the shoulder. FaceOnTrend uses a supplied motion reference to guide the pose, timing and framing. Your photo provides the subject, so you do not need to record the movement yourself or type a scene prompt. This version follows a roughly seven-second reference and produces a vertical 9:16 video.",
    "Choose a clear photo with useful upper-body detail, select 480P, 720P or 1080P, and review the generation cost before continuing. The format is designed around one subject rather than two people sharing a pose. AI-generated fingers and arm positions can vary, so review the finished clip before publishing. For a different short performance, explore Money Flex AI, Jisoo Addicted Dance or Hop Hop Hop AI on FaceOnTrend. Each uses the same account wallet, while the One-Time Pass remains a separate single-video purchase."
  ],
  "aliases": [
    "Bicep Heart trend",
    "Have You Ever Heard of a Bicep Heart",
    "Flex heart AI video",
    "Arm heart pose"
  ],
  "sections": [
    {
      "heading": "How to Make a Bicep Heart AI Video",
      "subsections": [
        {
          "heading": "1. Upload One Photo",
          "paragraph": "Choose one authorized JPG, PNG or WEBP image. Keep the intended subject easy to identify, with clear lighting and some upper-body context. You do not need to make the heart gesture in the photo; the motion reference supplies the action. Avoid group photos where it is unclear which subject should perform."
        },
        {
          "heading": "2. Choose a Resolution and Generate",
          "paragraph": "Select 480P, 720P or 1080P for the seven-second video. The generator shows the matching Credits quote before submission. Complete the photo authorization checks and use account Credits, or choose the available One-Time Pass. You stay within FaceOnTrend for the generation and purchase steps."
        },
        {
          "heading": "3. Review and Download Your Video",
          "paragraph": "When the result is ready, review the subject's appearance and the arm-and-hand movement, then download the video. Output length is separate from processing time: queue conditions and the model provider determine how long generation takes. Check your rights to the photos, likeness and any audio before sharing."
        }
      ]
    },
    {
      "heading": "Create the Bicep Heart Pose From Your Photo",
      "paragraphs": [
        "The reference controls the scene rather than asking you to choreograph a new performance. A neutral, unobstructed source image gives the model useful information about the subject's features, clothing and body proportions. A cropped portrait may provide less information for the moving arms than a wider shot. You can choose the output resolution, but this template keeps the same seven-second scene and vertical framing across the available tiers. Uploading a larger file does not automatically change the selected output resolution."
      ]
    },
    {
      "heading": "What Happens in the Bicep Heart Video?",
      "paragraphs": [
        "The clip moves from a relaxed camera-facing stance into the flex, then finishes by holding the heart gesture. A mostly fixed viewpoint keeps attention on the performer. The generation instructions follow that sequence and ask for consistent appearance throughout the shot. Fine details such as fingertips, sleeve edges and the exact heart outline are not guaranteed to reproduce perfectly. Inspect the complete result rather than assuming that every frame will match the example."
      ]
    },
    {
      "heading": "What Photo Works Best for Bicep Heart AI?",
      "paragraphs": [
        "Use a sharp image with one clear subject and even lighting. Including the shoulders, clothing and upper body can help preserve their appearance during the movement. Avoid severe motion blur, heavy beauty filters, objects covering important features and very dark backgrounds that hide the subject's outline. The source photo does not need to share the example's room or camera setup. Account uploads accept JPG, PNG or WEBP files up to 5 MB per photo; the guest One-Time Pass form displays its smaller combined upload limit. Always use material you own or have permission to process."
      ]
    },
    {
      "heading": "Bicep Heart Video Specifications and Pricing",
      "paragraphs": [
        "This FaceOnTrend template uses one photo and the configured NanoAPI reference workflow. The reference measures about 7.007 seconds, and the generation quote uses a seven-second tier. Account generation costs 47 Credits at 480P, 117 Credits at 720P or 327 Credits at 1080P. The separate $9.99 One-Time Pass covers one generation at 720P at the template’s shortest available duration; it does not add Credits to an account. Prices and purchase availability are shown before checkout. Neither method is a recurring subscription. The reference contains audio, but generated audio and motion can vary."
      ]
    },
    {
      "heading": "Share a Bicep Heart Video on TikTok, Reels or Shorts",
      "paragraphs": [
        "The vertical 9:16 output suits a portrait feed without requiring a separate editing layout. Review the downloaded video before posting, including any captions visible in the scene and any generated audio. A finished AI video is not evidence of a real filmed performance. If you plan to use it in advertising or another commercial project, check the rights to the depicted subject, source image and soundtrack separately. Buying a generation does not supply third-party music or likeness permissions. For another pose or movement, use the related FaceOnTrend pages below rather than sending your photo to a separate website."
      ]
    }
  ],
  "faqHeading": "Bicep Heart AI Video FAQ",
  "faqs": [
    {
      "question": "How many photos do I need for Bicep Heart AI?",
      "answer": "Upload one photo containing the subject you want to use. This template has one upload slot and does not require a second performer or a separate background image."
    },
    {
      "question": "Do I need to pose or film myself first?",
      "answer": "No. The supplied reference guides the movement. Upload a clear, authorized photo with useful upper-body context; you do not need to record a performance or enter a custom prompt."
    },
    {
      "question": "How long is the Bicep Heart video?",
      "answer": "The uploaded example and reference measure about 7.007 seconds. FaceOnTrend uses a seven-second generation tier in a vertical 9:16 frame. Processing time depends on the model provider and queue."
    },
    {
      "question": "Which resolutions and Credit prices are available?",
      "answer": "The seven-second template costs 47 Credits at 480P, 117 Credits at 720P or 327 Credits at 1080P. The generator shows the selected resolution and quote before you submit."
    },
    {
      "question": "Can I buy one Bicep Heart video without an account?",
      "answer": "When available, the $9.99 One-Time Pass covers one video at 720P at the template’s shortest available duration without adding account Credits. The paid order and result are accessed through the same browser session. Account Credit purchases and wallet generation require sign-in."
    },
    {
      "question": "What happens if generation fails?",
      "answer": "A definitive failure returns reserved account Credits. The One-Time Pass uses a separate entitlement workflow: a confirmed generation failure can restore the pass for another attempt. A refund to the original payment method is separate and follows the Refund Policy."
    },
    {
      "question": "What happens to my uploaded photo?",
      "answer": sharedPrivacyGuidance
    },
    {
      "question": "Can I use the Bicep Heart video commercially?",
      "answer": sharedRightsGuidance
    }
  ]
},
  "money-flex-ai": {
    heading: "What Is the Money Flex AI Trend?",
    paragraphs: [
      "Money Flex AI turns one uploaded photo into a playful cash-display video. The main performer holds a long chain of bundled notes, brings it toward the camera, tosses it forward and finishes with a wide fan of bills near their face. A low, fixed viewpoint makes the cash fill the foreground while the subject remains the focus of the scene. For a Wealth Cash look, the scene combines oversized cash bundles with a playful, confident performance. The format is also known as the All My Money Is Cash trend. On FaceOnTrend, the supplied reference guides the gestures, room, framing and timing, so you do not need to buy props, film a performance or write your own scene instructions.",
      "Upload one clear photo of a subject you have permission to use, then choose 480P, 720P or 1080P for the 15-second vertical video. A waist-up or fuller view can provide useful clothing and body context for the arm movements. Review the displayed credit quote and complete the photo permissions before generating. The cash is part of a generated meme scene, not a statement about the subject's real finances. AI-generated hands, banknotes, clothing and movement can vary, so preview the complete result before downloading or publishing. For another exaggerated scene, explore Millionaire AI or Flamingo Float AI within FaceOnTrend.",
    ],
    aliases: ["Wealth Cash AI", "All My Money Is Cash AI", "Money Flex trend", "Cash chain AI video", "Money fan AI effect"],
    sections: [
      { heading: "How to Make a Money Flex AI Video", subsections: [
        { heading: "1. Upload One Photo", paragraph: "Choose one sharp, authorized photo of the subject. Keep defining features visible and include some clothing and upper-body context when possible. No cash, special outfit or room setup is required in the uploaded image." },
        { heading: "2. Choose a Resolution and Generate", paragraph: "Select 480P, 720P or 1080P for the 15-second output, check the quote and complete the required permissions. Use account Credits or the available One-Time Pass flow. The scene prompt and motion reference are already configured." },
        { heading: "3. Preview and Download", paragraph: "Review the subject, cash gestures and final fan of bills when generation finishes. Download the completed video and check your permissions before posting it. Output length is separate from generation time, which depends on the provider and queue." },
      ] },
      { heading: "What Happens in the Money Flex Video?", subsections: [
        { heading: "Display the Chain of Cash Bundles", paragraph: "The subject holds and presents a long arrangement of bundled notes. Bringing it toward the fixed camera makes the cash appear large in the foreground." },
        { heading: "Toss the Cash Toward the Camera", paragraph: "The performer moves the chain through the frame and throws it forward. The reference controls the movement and pacing rather than requiring you to animate individual notes." },
        { heading: "Open a Bundle", paragraph: "The subject picks up a cash bundle, works it open and prepares to spread the bills. Hands and small objects can vary in AI output, so review this part of the completed clip." },
        { heading: "Finish With a Fan of Bills", paragraph: "The sequence ends with the performer holding a wide fan of notes near their face and looking toward the lens. Your photo identifies the same subject throughout the scene." },
      ] },
      { heading: "Create the All My Money Is Cash Meme From Your Photo", paragraphs: ["This template recreates the recognizable cash-display sequence through FaceOnTrend's existing NanoAPI reference workflow. The Wealth Cash effect is a visual joke built around oversized bundles and confident gestures. You do not need a separate CapCut template or a second AI website. Millionaire AI offers a different wealth-themed scene, while First Time at a Fancy Restaurant uses an awkward everyday misunderstanding rather than a cash performance."] },
      { heading: "What Photo Works Best for Money Flex AI?", paragraphs: ["Use a clear JPG, PNG or WEBP image with one recognizable subject, good lighting and unobstructed features. A waist-up or fuller photo gives the model more information about clothing and body appearance than a tight face crop. Avoid heavy filters, blur and group photos where the intended subject is ambiguous. You do not need to hold money in your photo.", "Account uploads allow up to 5 MB per photo; the guest purchase flow has a smaller combined limit shown in its upload form. Photos are processed through the existing safety and generation services. AI output may change small details, so choose your input carefully and inspect the result before sharing it."] },
      { heading: "Money Flex AI Video Length, Resolution and Credits", paragraphs: ["The output follows the approximately 15-second reference in a portrait 9:16 frame. Choose 480P for 100 Credits, 720P for 250 Credits or 1080P for 700 Credits. These are FaceOnTrend's shared duration-and-resolution tiers. The measured example video is approximately 15.046 seconds, and the quote uses the 15-second generation tier.", "Credits and the available One-Time Pass are separate purchase flows. Review the selected quote or checkout amount before generation. Credit costs depend on the selected output length and resolution, and eligible templates use the same account wallet."] },
    ],
    faqHeading: "Money Flex AI FAQ",
    faqs: [
      { question: "What is the Money Flex AI trend?", answer: "It is a photo-to-video meme featuring a performer showing a chain of cash bundles, tossing it toward the camera, opening a bundle and holding a fan of bills. It is also called the All My Money Is Cash trend." },
      { question: "How many photos do I need?", answer: "One photo. The uploaded subject is the single main performer throughout the cash-display sequence. This template has one photo upload position." },
      { question: "How long is the Money Flex video?", answer: "The generated clip follows an approximately 15-second reference in 9:16, with 480P, 720P or 1080P options. The example measures about 15.046 seconds. Processing time depends on the provider and queue; no fixed completion time is promised." },
      { question: "How many Credits does Money Flex AI cost?", answer: "A 15-second video costs 100 Credits at 480P, 250 Credits at 720P or 700 Credits at 1080P. The generator displays the selected amount before submission. The available One-Time Pass is a separate purchase option." },
      { question: "Do I need a prompt, cash props or a CapCut template?", answer: "No. The scene prompt and motion reference are already configured. Upload one authorized photo and select your resolution; you do not need to film yourself, supply money props or use another editing app." },
      { question: "What happens if generation fails?", answer: "A confirmed failed Credits generation returns the reserved Credits to your balance. A failed One-Time Pass task follows the existing entitlement retry or support process. A refund to the original payment method is separate and follows the Refund Policy." },
      { question: "What happens to my uploaded photo?", answer: sharedPrivacyGuidance },
      { question: "Can I publish or commercially use my Money Flex video?", answer: sharedRightsGuidance },
    ],
  },
  "first-time-at-a-fancy-restaurant-ai": {
    heading: "A fancy-restaurant tap mix-up from one photo",
    paragraphs: [
      "First Time at a Fancy Restaurant turns an unfamiliar washroom fixture into a short comedy. The guest stands at a stone basin beneath hanging taps, tries to work out how the water starts and reacts to the unexpected setup. Your photo supplies that one main subject, including the same subject's reflection in the mirror. The reference guides the gestures, room, camera framing and timing. This FaceOnTrend version follows a roughly 13-second reference in a vertical 9:16 frame, with 480P, 720P and 1080P options. It uses the awkward discovery at the basin rather than the seating mistake in First Time in a Fancy Cafe.",
      "Upload one clear JPG, PNG or WEBP photo with visible features and some clothing or body context when possible. You do not need to photograph the subject in a restaurant or write a prompt: the scene and actions are already configured. Choose a resolution, review the credit quote and complete the authorization checks before generating. Preview the result before downloading or sharing, because AI motion, appearance and reflections can vary. Use only photos and likenesses you have permission to use. If you enjoy this kind of visual misunderstanding, explore First Time in a Fancy Cafe, Coffee Making AI and Window Peeper for other formats available directly on FaceOnTrend.",
    ],
    aliases: ["Your First Time at a Fancy Restaurant", "First Time in a Fancy Restaurant", "Fancy Restaurant AI trend", "Fancy restaurant hanging-tap trend"],
    sections: [
      {
        heading: "What Is the First Time at a Fancy Restaurant Trend?",
        paragraphs: [
          "The First Time at a Fancy Restaurant trend finds comedy in trying to look comfortable around an unfamiliar luxury fixture. In this reference, the guest is at a restaurant washbasin with taps suspended from above. They try different hand movements, examine the fixture and react as they work out what to do. The elegant setting and the guest's uncertainty create the contrast that makes the moment relatable.",
          "It has a similar awkward-first-visit tone to the fancy cafe trend, but the action is different. This restaurant video focuses on washing hands, not sitting on a small table or waiting for a second guest to enter. The visible mirror image is a reflection of the same character, so this version needs only one uploaded subject.",
        ],
      },
      {
        heading: "How to Make a First Time at a Fancy Restaurant AI Video",
        subsections: [
          { heading: "1. Upload Your Photo", paragraph: "Choose one authorized photo for the guest at the basin. Keep the subject's defining features clear. A waist-up or fuller image can provide more clothing and body context than a tight face-only crop." },
          { heading: "2. Select Your Resolution and Generate", paragraph: "Choose 480P, 720P or 1080P, check the displayed credit quote and complete the required photo permissions. The configured NanoAPI reference workflow supplies the restaurant actions; no prompt entry or separate editing app is needed." },
          { heading: "3. Preview and Download Your Video", paragraph: "When generation finishes, review the main subject, hand movements and mirror reflection. Download the result when you are ready. Generation time depends on the provider and queue and is separate from the clip's output length." },
        ],
      },
      {
        heading: "What Happens in the Fancy Restaurant Video?",
        paragraphs: [
          "The guest stands at the stone washbasin and faces an unusual hanging tap. They bring their hands beneath the fixture, inspect it and try to understand the unfamiliar controls. The gestures and reactions carry the joke without needing an elaborate story or a second performer.",
          "The reference supplies the bright restaurant washroom, mirror, hanging fixtures and timing. Your uploaded subject follows the guest's actions. The mirror should represent the same subject throughout the scene; AI-generated reflections and fine hand details can still vary, so inspect the full result before publishing it.",
        ],
      },
      {
        heading: "What Photo Works Best for the Fancy Restaurant AI Template?",
        paragraphs: [
          "Use a sharp, well-lit image with one recognizable subject. Avoid heavy blur, extreme filters or objects hiding defining features. Include some clothing and body context when possible, since a face close-up gives the model less information about the rest of the subject. You do not need to hold your hands in a washing pose or stand beside a tap in the uploaded photo.",
          "Account uploads support JPG, PNG or WEBP files up to 5 MB per photo. The One-Time Pass flow has a smaller combined upload limit shown in its form. Only one photo is used for this restaurant scene; the mirror reflection is not a second upload role.",
        ],
      },
      {
        heading: "Fancy Restaurant Video Length and Credits",
        paragraphs: [
          "The reference video measures approximately 12.885 seconds. The template uses a rounded 13-second generation and pricing tier: 87 Credits at 480P, 217 Credits at 720P or 607 Credits at 1080P. The output follows the reference timing, so the finished length is approximately 13 seconds. The separate example video measures about 13.605 seconds and does not determine the charge.",
          "Account Credits and the available One-Time Pass use separate purchase flows. Check the selected quote or checkout amount before generating. A confirmed failed Credits generation returns the reserved Credits; a card-payment refund follows the separate Refund Policy.",
        ],
      },
    ],
    faqHeading: "First Time at a Fancy Restaurant AI FAQ",
    faqs: [
      { question: "What is the First Time at a Fancy Restaurant trend?", answer: "It is a short comedy about a guest trying to use an unfamiliar hanging tap at a fancy restaurant washbasin. The reference follows the guest's hand gestures and puzzled reactions in that setting." },
      { question: "How do I make a First Time at a Fancy Restaurant AI video?", answer: "Upload one clear photo, choose 480P, 720P or 1080P, check the quote and generate through the available Credits or One-Time Pass flow. Preview the result before downloading it." },
      { question: "Do I need a second photo for the mirror reflection?", answer: "No. The reflection belongs to the same guest supplied by the single uploaded photo. This template has one photo upload position." },
      { question: "How is this different from First Time in a Fancy Cafe?", answer: "The cafe template follows a seating misunderstanding and supports an optional second guest. This restaurant template follows one guest trying to use a hanging tap at a washbasin. It does not use the cafe's table or bench roles." },
      { question: "How long is the generated restaurant video?", answer: "The reference is about 12.885 seconds, and the generation quote uses a rounded 13-second tier. The displayed example is about 13.605 seconds. All output options use a vertical 9:16 frame." },
      { question: "How many Credits does this template cost?", answer: "The 13-second tier costs 87 Credits at 480P, 217 Credits at 720P or 607 Credits at 1080P. The generator displays the selected amount before submission. A One-Time Pass is a separate purchase option." },
      { question: "Do I need a prompt or video editing skills?", answer: "No prompt entry or manual reference editing is required. The scene instructions and reference are configured on FaceOnTrend. Generation can vary in appearance, movement and reflections, so preview the completed clip before sharing." },
      { question: "Can I use someone else's photo and publish the result?", answer: sharedRightsGuidance },
    ],
  },
  "hop-hop-hop-ai": {
    heading: "What Is the Hop Hop Hop AI Trend?",
    paragraphs: [
      "Hop Hop Hop AI brings a playful two-person dance to your photos. One performer starts close to the camera while the other stands farther back. Small hops lead into a flat-palm gesture that makes the distant performer appear to crouch under a giant hand. The pair then exchange positions and take turns in the visual joke. The effect comes from perspective and timing, rather than physical contact. The FaceOnTrend example uses an indoor room and a fixed vertical view. Watch it before uploading so you can identify both starting roles and the moment they swap.",
      "On FaceOnTrend, upload two separate photos and assign one subject to each role. The configured reference guides the movement, room, camera framing and sequence; you do not need to film yourself dancing or write a prompt. Generate an eight-second 9:16 video at 480P, 720P or 1080P and review the displayed credit quote before submitting. Use clear photos with visible features and some body context when possible. AI-generated movement, clothing and fine details can vary, so preview the finished clip before sharing it. If you want another duo performance, explore Jisoo Addicted Dance or Chipmunks Dance AI within FaceOnTrend.",
    ],
    aliases: ["Hop Hop Hop dance", "Squished or get squashed", "Hop Hop Hop duo trend", "Palm squish AI video"],
    sections: [
      { heading: "How to Make a Hop Hop Hop AI Video", subsections: [
        { heading: "1. Upload Two Photos and Assign the Roles", paragraph: "Choose one authorized photo for each performer. Image 1 follows the person nearest the camera in the opening frame. Image 2 follows the person farther back. Use a separate image for each slot so the intended roles are clear." },
        { heading: "2. Select Your Resolution and Generate", paragraph: "Choose 480P, 720P or 1080P for the eight-second clip. Check the displayed price, complete the photo authorization checks and generate with account Credits or the available One-Time Pass flow." },
        { heading: "3. Review and Download Your Video", paragraph: "Preview the full result when generation finishes. Check both subjects, the palm gesture and the position swap before downloading or publishing. Processing time depends on the provider and queue; eight seconds describes the finished clip, not the waiting time." },
      ] },
      { heading: "What Happens in the Hop Hop Hop Dance Video?", paragraphs: ["The supplied example begins with one performer in the foreground and a partner behind them. The hops and palm gesture create a playful forced-perspective squish. A change in positions lets the other person perform the foreground gesture. Your uploaded subjects keep their assigned roles through this exchange. The reference guides the room, movement and timing, while AI generation can introduce variations; an exact frame-for-frame match is not guaranteed."] },
      { heading: "Create the Squished or Get Squashed Trend With a Friend", paragraphs: ["Image 1 and Image 2 identify performers, not permanent screen positions. The subject assigned to the foreground role remains the same subject when that performer moves back, and the second subject remains assigned to the partner who comes forward. For a different rhythm or a larger cast, compare Halloween Dance and Chipmunks Dance AI before choosing your format."] },
      { heading: "Hop Hop Hop AI Output Options and Credits", paragraphs: ["The generated video is eight seconds in a portrait 9:16 frame. It costs 53 Credits at 480P, 133 Credits at 720P or 373 Credits at 1080P. These are the shared duration-and-resolution tiers used by FaceOnTrend, rather than the prices on a separate trend website. The One-Time Pass is a separate purchase option; review the checkout amount and selected template before payment. The example video's measured duration is approximately 8.264 seconds and is separate from the eight-second generation quote."] },
      { heading: "What Photos Work Best for the Hop Hop Hop AI Generator?", paragraphs: ["Use JPG, PNG or WEBP files, with one clear subject in each. Account uploads allow up to 5 MB per photo; the guest flow has a smaller combined upload limit shown in its form. Good light and visible clothing or body context help describe the subjects beyond a face close-up. Avoid heavy filters, blur, masks and group photos that make the intended subject ambiguous. You do not need to photograph either person hopping or standing in the reference room."] },
    ],
    faqHeading: "Hop Hop Hop AI FAQ",
    faqs: [
      { question: "How many photos do I need for Hop Hop Hop AI?", answer: "This FaceOnTrend template requires two separate photos, one for each performer. Upload them to Image 1 and Image 2. The two-photo requirement is shown before you generate." },
      { question: "Who performs the palm squish first?", answer: "Image 1 follows the performer nearest the camera in the reference video's opening frame. Image 2 follows the performer farther back. These role assignments remain consistent when the performers exchange positions." },
      { question: "How long is the video and what resolutions are available?", answer: "Generation produces an eight-second 9:16 video at 480P, 720P or 1080P. The displayed reference example measures about 8.264 seconds. Output duration does not describe generation time." },
      { question: "How many Credits does a Hop Hop Hop video cost?", answer: "The eight-second video costs 53 Credits at 480P, 133 Credits at 720P or 373 Credits at 1080P. The generator shows the selected quote before submission. A One-Time Pass uses its own purchase flow instead of deducting account Credits." },
      { question: "Do I need a prompt or a CapCut template?", answer: "No. The motion reference and short scene prompt are already configured on FaceOnTrend. Upload your photos, assign the roles and choose a resolution; there is no need to visit a separate AI video site or enter a prompt." },
      { question: "Will a face-only selfie preserve the whole outfit and body?", answer: "A face-only image gives the model limited information about clothing and body appearance. A sharp waist-up or fuller photo can provide more context. AI results can still vary in features, clothing and movement; review the complete clip before sharing." },
      { question: "What happens if generation fails?", answer: "A confirmed failed Credits generation returns the reserved Credits to your balance. A failed One-Time Pass task follows the existing entitlement retry or support process. A card-payment refund is separate and follows the Refund Policy; a result you dislike is not automatically a confirmed generation failure." },
      { question: "Can I use a friend's photo and share the finished video?", answer: sharedRightsGuidance },
    ],
  },
  "2027-new-year-ai-trend": {
    heading: "What Is the 2027 New Year Climb AI Format?",
    paragraphs: [
      "The 2027 New Year AI trend imagines a bold arrival into the new year: a subject climbs onto enormous 2027 numbers above a mountain landscape, then celebrates as the camera reveals the view. Sunset light, oversized white typography and the sudden change from close-up to wide shot give the scene its visual hook. On FaceOnTrend, one photo supplies the main subject for a newly generated four-second version. The configured scene starts with a climb over the edge of the structure and ends with an open-arm pose above the peaks. New Year edits on TikTok and Reels use the wide shot as the greeting. The climb starts tightly framed, so the viewer only sees the full 2027 and mountain view at the payoff.",
      "This template uses NanoAPI Seedance 2.5 with a default portrait 9:16 frame and a fixed four-second output. Choose 480P, 720P or 1080P, then review the displayed credit quote before you generate. You do not need a mountain photo, a winter outfit or a prompt of your own: the scene script is already configured. Use a sharp photo showing one recognizable subject, with clear features and some body context when possible. Complete the authorization checks, generate through your selected purchase flow and preview the finished result before downloading. AI generation can vary in its motion, clothing, text shapes and fine details; check the whole clip before sharing it.",
    ],
    aliases: ["Goodbye 2026 Welcome 2027", "Hello 2027 AI", "Welcome 2027 AI"],
    sections: [
      { heading: "How to Make a 2027 New Year AI Video", subsections: [
        { heading: "1. Upload One Photo", paragraph: "Choose a clear image of one subject you have permission to use. Keep defining features visible. Your photo provides the subject; the template supplies the mountain setting and celebration." },
        { heading: "2. Choose Your Resolution and Generate", paragraph: "Select 480P, 720P or 1080P for the four-second output. Review the quote and complete the authorization checks. Use account Credits or the available One-Time Pass flow." },
        { heading: "3. Preview and Download", paragraph: "Once generation finishes, review the subject, movement and 2027 lettering, then download your video. Save a local copy of guest-order videos before clearing browser data." },
      ] },
      { heading: "Climb Giant 2027 Numbers Above the Mountains", paragraphs: ["The four-second script has two shots: a close view of the subject climbing during the first two seconds, followed by a dramatic pull-out to reveal the full 2027 structure on the summit. The uploaded photo identifies the same main subject through both shots."] },
      { heading: "What Photo Works Best for the Hello 2027 AI Trend?", paragraphs: ["Use one well-lit subject per photo, with sharp features and little obstruction. A waist-up or fuller view can provide useful appearance and clothing context. Avoid group images, heavy blur and extreme filters. You do not need to photograph the subject climbing or standing outdoors."] },
    ],
    faqHeading: "2027 New Year AI Trend FAQ",
    faqs: [
      { question: "Who climbs the giant 2027 numbers?", answer: "The one subject from your photo appears in both the climb and the mountaintop celebration. Use a photo with clear features and some body context." },
      { question: "Do I need to upload a mountain or a picture of 2027?", answer: "The script supplies the summit and the giant numbers. The upload slot is for the climber." },
      { question: "When does the camera reveal the full 2027?", answer: "The four-second script begins with a close view of the climb and pulls back for the wide reveal near the end. Preview the digits before posting." },
      { question: "How many Credits does the 2027 mountain climb cost?", answer: "A four-second video costs 27 Credits at 480P, 67 Credits at 720P or 187 Credits at 1080P. The generator displays the selected quote before submission. The One-Time Pass is a separate purchase flow." },
      { question: "Can friends appear together on top of the 2027 numbers?", answer: "This version is built around one climber and has one subject slot. A single-subject photo works best." },
    ],
  },
  "58th-floor-ai": {
    heading: "What Is the 58th Floor AI Trend?",
    paragraphs: [
      "58th Floor AI brings a two-person studio performance to your own photos. The recognizable setting is a teal room with a microphone suspended between the performers. On FaceOnTrend, Image 1 takes the role on the left in the opening frame, while Image 2 takes the role on the right, as you see the video. Those starting positions identify the roles even when the camera cuts to a closer view. Watch the supplied demo to check the gestures, framing and performance before choosing your photos. You do not need to write a prompt or record a performance yourself.",
      "Upload two separate, clear photos with one subject in each. Visible features, clothing and some body context help the model carry each subject through the movement. The configured output is 15 seconds, available at 480P, 720P or 1080P. The uploaded reference is a 16:9 file containing a vertical performance with black side bars; this template follows that reference framing. Select a resolution and review the displayed credit quote before generating. When the result is ready, preview the full video and download it. AI-generated details and motion can vary, so review the finished clip before sharing it and use only photos and material you have permission to use.",
    ],
    aliases: ["58th Floor AI trend", "Teal studio rap trend", "Hanging mic AI video", "58th Floor duo video"],
    sections: [
      { heading: "How to Make a 58th Floor AI Video", subsections: [
        { heading: "1. Upload Two Photos", paragraph: "Add Image 1 for the opening left-side performer and Image 2 for the opening right-side performer. Positions are from the viewer's perspective. Use a separate photo for each subject." },
        { heading: "2. Choose Your Resolution and Generate", paragraph: "Choose 480P, 720P or 1080P for the 15-second performance. Review the quote, complete the authorization checks and generate through the available Credits or One-Time Pass flow." },
        { heading: "3. Preview and Download", paragraph: "When generation completes, watch the result and download your video. Save a local copy of a guest-order video before clearing your browser's site data." },
      ] },
      { heading: "Two Photos, Two Roles in the Teal Studio", paragraphs: ["The starting left and right positions define Image 1 and Image 2. The motion reference guides the studio performance, gestures and camera cuts; the photos provide the subjects. A close-up does not change which photo belongs to which role."] },
      { heading: "What Photos Work Best for 58th Floor AI?", paragraphs: ["Use sharp, well-lit images with one recognizable subject per photo. Keep important features visible and include clothing or body context where possible. Avoid heavy blur, group photos and objects covering the subject. You do not need a teal background or a microphone in your source images."] },
    ],
    faqHeading: "58th Floor AI FAQ",
    faqs: [
      { question: "What is the 58th Floor AI video?", answer: "It is a newly generated duo performance guided by the supplied teal-studio reference, with a hanging microphone and two subjects from your uploaded photos." },
      { question: "Which photo controls each performer?", answer: "Image 1 controls the performer on the left in the opening frame. Image 2 controls the performer on the right. Left and right are as seen by the viewer, and the assignments stay consistent through camera cuts." },
      { question: "How long is the video, and what does it cost?", answer: "The configured output is 15 seconds. It costs 100 Credits at 480P, 250 Credits at 720P or 700 Credits at 1080P. The selected quote appears before generation. Processing time is separate from output duration and depends on the provider and queue." },
      { question: "Is the output vertical?", answer: "The uploaded reference is a 1920 × 1080 horizontal file with a vertical performance centered between black side bars. The template uses 16:9 framing to match that file; it does not promise a cropped, full-frame vertical export." },
      { question: "Do I need a 58th Floor AI prompt or CapCut template?", answer: "No. The scene instructions and reference are already configured. Upload two photos and use the generator on this page without writing a prompt or preparing a CapCut project." },
      { question: "Is this the official artist performance?", answer: "No. This is an independent AI template, not an official performance or an endorsement by the artists. Generated details and motion may vary." },
      { question: "Can I share the generated video?", answer: sharedRightsGuidance },
      { question: "What happens to my photos?", answer: sharedPrivacyGuidance },
    ],
  },
  "flamingo-float-ai": {
    heading: "What Is the Flamingo Float AI Format?",
    paragraphs: [
      "The Flamingo Float AI trend turns a rooftop infinity-pool scene into a short, playful video: a subject relaxes on a bright pink flamingo inflatable, with water and a high-rise skyline filling the frame. The oversized float and the pool-edge perspective give the scene its recognizable visual hook. On FaceOnTrend, one uploaded photo supplies the subject for your own reference-led version. Watch the demo above to see the prepared scene, floating motion, and camera view before you generate. This template has one subject upload, with the setting already configured. Short-form remix creators cast a new person or character as the poolside lead. The oversized pink float and relaxed pose make the joke readable at a glance, and the ‘Hey bro’ and ‘Thank you bro’ lines are shorthand for the meme.",
      "The template offers an 8-second vertical result at 9:16, with 480P, 720P, or 1080P resolution. You provide the subject photo; the template already supplies the scene instructions and motion reference. A clear image with visible facial or other distinguishing features, clothing, and some body context gives the model useful information for the relaxed seated pose. Your source photo does not need a swimming pool or city background. Choose an output resolution, review its displayed credit cost, and complete the authorization checks before generating. Results are newly generated, so small details, poses, and scene continuity can vary between runs.",
    ],
    aliases: ["Flamingo Float AI trend", "Infinity pool flamingo trend", "Hey bro flamingo trend", "Thank you bro trend", "Flamingo floatie AI"],
    sections: [
      { heading: "How to Make the Flamingo Float AI Trend With Your Photo", subsections: [
        { heading: "1. Upload One Photo", paragraph: "Choose a clear photo of one subject you have permission to use. Keep defining features visible and include some clothing or body context when possible. Upload JPG, PNG, or WEBP within the limits shown in your purchase flow." },
        { heading: "2. Choose Your Resolution", paragraph: "The output duration is 8 seconds. Select 480P, 720P, or 1080P and review the quote shown in the generator. You can use account credits or the available One-Time Pass purchase flow." },
        { heading: "3. Generate, Preview and Download", paragraph: "Complete the authorization checks and start generation through your selected flow. When the result is ready, preview it and download the video. Keep a local copy of guest-order videos before clearing your browser's site data." },
      ] },
      { heading: "What Happens in the Flamingo Infinity-Pool Video?", paragraphs: ["The scene centers on a subject reclining on a bright pink flamingo inflatable in a rooftop pool. Tall buildings fill the background while the water and wider camera view give the clip a relaxed, cinematic feeling. The reference guides the action and setting; you do not need to write a prompt or manually edit a video timeline."] },
      { heading: "What Photo Works Best for Flamingo Float AI?", paragraphs: ["Use one sharply focused subject with even lighting and unobstructed defining features. An image that shows more than a tightly cropped face can help communicate clothing, proportions, and overall appearance. Avoid group photos, heavy blur, and important features hidden behind objects. Use only material you own or have permission to upload."] },
    ],
    faqHeading: "Flamingo Float AI Trend FAQ",
    faqs: [
      { question: "Is this the Hey Bro, Thank You Bro pool meme?", answer: "It is FaceOnTrend’s take on the pink flamingo infinity-pool scene associated with those lines. The demo shows this template’s setup." },
      { question: "Whose photo goes on the flamingo float?", answer: "Upload one photo for the subject reclining on the inflatable. A sharp view of their face and upper body is helpful." },
      { question: "Do I need a photo from a rooftop pool?", answer: "The template supplies the flamingo float, infinity pool and skyline. Your photo defines the rider." },
      { question: "How long is the pink flamingo scene?", answer: "The clip is configured for eight seconds in a vertical 9:16 frame." },
      { question: "Does the float clip have the meme’s exact dialogue?", answer: "Sound is enabled, but the generated dialogue, voice and timing can vary." },
    ],
  },
  "chipmunks-dance-ai": {
    heading: "What Is the Chipmunks Trio Dance AI Format?",
    paragraphs: [
      "Chipmunks Dance is a three-person dance format built around coordinated turns, footwork, and changes of position. This FaceOnTrend template creates a new performance from your three uploaded subject photos, guided by the prepared dance reference. The opening frame determines the cast: Center is the subject at the front and middle, Left is the dancer on the left as you see the screen, and Right is the dancer on the right. Those assignments follow the same performers throughout the movement, rather than changing whenever they cross the frame. Friends and character-edit accounts remix the trio for TikTok and Reels. The formation makes it easy to match each member of a friend group to a spot before the synchronized turns begin.",
      "Choose a 10- or 20-second vertical video in 480P, 720P, or 1080P. You can also provide a separate background image to guide the environment of your new scene. If you leave Background empty, the reference setting guides the result. Your dancer photos and optional background remain separate inputs, so a scene image is not treated as a fourth cast member. Review the demo, match your three photos to the role portraits, select your output settings, and check the displayed quote before generating. No editing timeline or prompt writing is required.",
    ],
    aliases: ["Alvin and the Chipmunks Dance", "Chipmunks Dance Trend", "Chipmunks Trio Dance"],
    sections: [
      {
        heading: "How to Make a Chipmunks Dance AI Video",
        subsections: [
          { heading: "Upload Center, Left and Right", paragraph: "Add three separate dancer photos using the opening frame as your guide. Add a fourth image only if you want to guide the background." },
          { heading: "Pick the dance length and check the quote", paragraph: "Choose 10 or 20 seconds and 480P, 720P or 1080P with Credits. The generator shows the new quote as you change settings. A One-Time Pass uses 10 seconds at 720P." },
          { heading: "Generate and watch the formation changes", paragraph: "Check that the three dancers stay recognizable through the turns, then download the vertical video." },
        ],
      },
      { heading: "What Photos Work Best for the Chipmunks Dance?", paragraphs: ["Use one recognizable subject per dancer photo, with a sharp face, visible clothing, and even lighting. A fuller body view can provide useful outfit and proportion details for the dance. Avoid group shots, heavy blur, and features hidden by objects. Upload JPG, PNG, or WEBP files within the limits shown in your purchase flow. All photos, including the optional background, undergo the existing safety checks."] },
      { heading: "Keep Each Dancer in Their Opening Role", paragraphs: ["Center, Left and Right describe the starting positions only. The same subject should continue through that performer's choreography as the group turns and changes places. AI motion, fine details, and background consistency can vary, so review the whole performance before sharing. The template generates a new video and is not an official TikTok, CapCut, or character-brand product."] },
    ],
    faqHeading: "Chipmunks Dance AI FAQ",
    faqs: [
      { question: "Can I do the Chipmunks Dance with two friends?", answer: "Yes. Add three photos, one for each dancer. All three dancer slots are required." },
      { question: "How do I tell Center, Left and Right apart?", answer: "Use the first frame as seen on your screen. Center starts in the middle, with Left and Right on either side. The labels refer to those opening positions." },
      { question: "Can the Chipmunks trio dance in my own setting?", answer: "Use the optional Background slot for a setting photo. The other three uploads still define the dancers." },
      { question: "Is the 20-second Chipmunks Dance a loop?", answer: "The 10- and 20-second versions use separate choreography references." },
      { question: "Will the trio dance have sound?", answer: "Sound is enabled. Preview the choreography and audio together before sharing because synchronization can vary." },
    ],
  },
  "end-of-watch-ai": {
    heading: "What Is the End of Watch Locker Room AI Format?",
    paragraphs: [
      "End of Watch AI turns two uploaded photos into the two subjects of a locker-room video. The recognizable format uses a close, wide-angle camera, blue lockers, and a sequence of objects presented to the lens. Watch the demo above to see the scene and pacing used by this FaceOnTrend template. The two upload positions have different roles: Image 1 supplies the subject performing the bald character’s actions, while Image 2 supplies the other character. Role portraits beside the labels help you keep that order clear before you select your files. The reference is horizontal, so this scene uses a 16:9 frame rather than a vertical dance layout. The format suits two-person character edits on feeds like TikTok and Reels. The near-lens props and partner in the background give viewers a clear sense of who leads the scene without a long setup.",
      "This template follows the uploaded reference clip for a 9-second output tier. Your photos supply the subjects; the reference guides the setting, movement, and camera rhythm. Choose an available resolution before generating. The template provides the instructions, so you do not need to write a prompt or assemble the scene in a video editor.",
    ],
    aliases: ["End of Watch locker scene", "End of Watch locker room AI", "Police locker room AI video"],
    sections: [
      {
        heading: "How to Make an End of Watch AI Video",
        subsections: [
          { heading: "Upload both locker-room subjects", paragraph: "Use Image 1 for the bald character’s actions and Image 2 for the other character. Choose two clear photos with the faces visible." },
          { heading: "Set the resolution for the wide shot", paragraph: "Select 480P, 720P or 1080P for the 9-second tier and check the credit quote. A One-Time Pass uses 720P." },
          { heading: "Generate and check the near-lens moments", paragraph: "Preview both roles and the objects presented to the lens, then download the horizontal video." },
        ],
      },
      {
        heading: "What Happens in the End of Watch AI Video?",
        paragraphs: ["The reference begins with a close view of the lead subject in front of blue lockers. Its handheld perspective and near-lens actions create an intimate, exaggerated sense of distance. The template follows this reference performance rather than offering a separate scene editor or a choice of alternative props. Generated details and movements can vary between runs."],
      },
      {
        heading: "What Photo Works Best for End of Watch AI?",
        paragraphs: ["Use a sharp, well-lit image with a single recognizable subject in each upload. A front-facing or near-front-facing view gives the model useful facial detail for the close camera framing. Include some upper-body and clothing context when possible. You do not need a locker-room background in your photo. Upload JPG, PNG, or WEBP within the size limit shown in the generator."],
      },
    ],
    faqHeading: "End of Watch AI FAQ",
    faqs: [
      { question: "Which photo performs the bald character’s actions?", answer: "Image 1 performs those actions. Image 2 casts the other character. Check the role portraits before uploading." },
      { question: "Can a friend play the second locker-room character?", answer: "Yes. Use one authorized photo of each person and keep the two photos in their respective slots." },
      { question: "Can I pick different props for the locker-room shots?", answer: "The reference supplies the staged objects and when they reach the lens. The two uploads define the cast." },
      { question: "Why is the locker-room remake horizontal?", answer: "The template follows the reference’s 16:9 framing, with room for both subjects and the near-camera props." },
      { question: "How long does the End of Watch locker-room sequence run?", answer: "It uses the 9-second tier. The motion reference is about 9.4 seconds, so the finished clip can be close to that length." },
    ],
  },
  "damon-salvatore-ai": {
    heading: "What Is the Damon Salvatore Church Entrance AI Format?",
    paragraphs: [
      "The Damon Salvatore template places one recognizable subject at the center of a dramatic church-entrance sequence. Its reference-led staging emphasizes a measured arrival, moody architecture, controlled movement, and the polished tension of a supernatural television scene. You can choose a 10- or 15-second vertical result, rendered in 480P, 720P, or 1080P at 9:16 with resolution-based credit pricing. That makes the format especially useful for TikTok, Reels, Shorts, character edits, fan-style transformations, and concise cinematic reveals where the entrance itself is the story. On TikTok and Reels, Vampire Diaries fans cast themselves or another favorite character in the church walk. The slow aisle walk and the room turning to look do most of the storytelling, so the reveal works before the viewer reads the caption.",
      "Upload one JPG, PNG, or WEBP file up to 5 MB. Choose a clear, well-lit image in which the subject's main features are unobstructed; a photo that also communicates clothing and overall appearance gives the model more useful visual context for a full-scene entrance. The template adapts the action to people, animals, illustrated characters, toys, and other recognizable subjects without promising a perfect recreation of every movement. Unlike the dance templates, this format is driven by atmosphere, pacing, and a single lead character moving through a specific architectural setting.",
    ],
    aliases: ["Damon Salvatore Church Scene", "Damon Salvatore Entering Church", "Replace My Namesake"],
    sections: [
      {
        heading: "How to Make a Damon Salvatore AI Video",
        subsections: [
          { heading: "Upload your church entrance lead", paragraph: "Choose one photo with a clear face and enough of the outfit visible to carry the walk down the aisle." },
          { heading: "Choose the church cut and resolution", paragraph: "Pick 10 or 15 seconds, choose 480P, 720P or 1080P with Credits, and check the quote. The One-Time Pass uses the shorter cut at 720P." },
          { heading: "Preview the entrance and save it", paragraph: "Generate the video, watch the door, aisle and close-up beats in sequence, and download the result." },
        ],
      },
    ],
    faqHeading: "Damon Salvatore Church Entrance AI FAQ",
    faqs: [
      { question: "Whose role does my photo take in the church scene?", answer: "Your photo casts the person walking into the church. The reference sets the aisle, camera angles and the other people’s roles." },
      { question: "What changes between the 10- and 15-second Damon cuts?", answer: "The 10-second cut centers on the church entrance. The longer version extends it into a faster montage after the entrance." },
      { question: "Can two friends walk down the aisle together?", answer: "This format has one upload slot and one lead entrance role. Use a single-subject photo for that role." },
      { question: "Do I need a church or a leather jacket in the photo?", answer: "Use a clear portrait from any setting. The reference supplies the church, and an image showing more of the subject’s outfit can help carry their look into the clip." },
      { question: "Does the church entrance have sound?", answer: "Sound is enabled. The generated audio can vary with the result and the selected cut." },
    ],
  },
  "window-peeper-ai": {
    heading: "What Is the Window Peeper AI Format?",
    paragraphs: [
      "Window Peeper is a compact visual joke set outside a window after dark. One uploaded subject becomes the focus of a 14-second scene that builds toward an awkward, direct look at the camera. The nocturnal setting, restrained pacing, and deliberately uncomfortable reveal give the result a different rhythm from a dance or action template. Output is available in 480P, 720P, or 1080P at 9:16 with resolution-based credit pricing, ready for TikTok, Reels, Shorts, reaction posts, group-chat jokes, or a quick comedic cut inside a longer edit. In short-form remakes, creators put themselves or a pet in the only warmly lit window. The burger bite sets up the scene, and the subject freezing when they spot the lens makes the stare work as a reaction clip.",
      "Provide one JPG, PNG, or WEBP image no larger than 5 MB. A bright, sharply focused subject with visible defining features works best against the template's darker environment; avoid heavy occlusion, extreme blur, or a face hidden by accessories. A portrait or upper-body view is usually more relevant here than a distant full-body shot because the scene depends on recognition and expression rather than elaborate choreography. The model creates a new late-night window scene from the photo and prompt rather than copying a face onto existing footage, and results can vary with the source image and current model behavior.",
    ],
    aliases: ["Burger Window Meme", "Burger Thru Window", "Caught at the Window"],
    sections: [
      {
        heading: "How to Make a Window Peeper AI Video",
        subsections: [
          { heading: "Upload the diner behind the glass", paragraph: "Choose one well-lit photo with the subject’s eyes and face visible for the moment they notice the camera." },
          { heading: "Choose the window clip’s resolution", paragraph: "Choose 480P, 720P or 1080P for the 14-second video and check the displayed credit quote before generating. A One-Time Pass uses 720P." },
          { heading: "Generate and watch the reveal", paragraph: "Preview the camera’s approach, the mid-bite stare and the curtain reaction. Download the finished video." },
        ],
      },
    ],
    faqHeading: "Window Peeper AI FAQ",
    faqs: [
      { question: "Does my photo play the diner or the person outside?", answer: "Your photo plays the diner inside the apartment. The camera approaches from outside the window." },
      { question: "What happens after the diner spots the camera?", answer: "The scene calls for a burger bite, an awkward look into the lens and a curtain-closing reaction. The exact timing can vary." },
      { question: "Can my pet be the one caught mid-bite?", answer: "Yes. Upload one clear photo of your pet. Movements are adapted to the subject’s anatomy." },
      { question: "Do I need a window or a burger in my photo?", answer: "The template provides the lit apartment, nighttime exterior and burger. Use a photo that clearly shows the subject." },
      { question: "How long is the Burger Window Meme clip?", answer: "It is configured for 14 seconds in a vertical 9:16 frame." },
    ],
  },
  "jme-ai-video": {
    heading: "A portrait-led UK grime performance format",
    aliases: ["JME Freestyle", "Check One Check Two", "Check 1 Check 2", "checkonechecktwo", "JME rap trend"],
    paragraphs: [
      "The JME AI Video template brings the Check One Check Two freestyle trend into a 14-second, UK grime-inspired performance led by the subject in your photo. The composition follows a vertical, portrait-led presentation with performance energy, rhythmic body language, and the direct presence associated with short-form music edits. It renders in 480P, 720P, or 1080P at a 9:16 frame with resolution-based credit pricing, making it suited to TikTok, Instagram Reels, YouTube Shorts, music-page posts, artist concepts, and playful character performances. Audio is part of the configured format, although the generated visuals and identity consistency can still vary between runs.",
      "Upload one clear JPG, PNG, or WEBP image up to 5 MB. Use a well-lit subject with the main facial or identifying features unobstructed. Because the template includes performance movement, a source that shows the subject's appearance beyond a tight face crop can provide more context, but no particular pose guarantees perfect motion. Human portraits, animals, toys, and stylized characters can be interpreted according to their own anatomy and visual design. Compared with the comedy formats, JME focuses less on a punchline and more on attitude, framing, and the feel of a concise grime performance.",
    ],
    sections: [
      {
        heading: "Check One Check Two and the JME Freestyle Trend",
        paragraphs: [
          "Check One Check Two, Check 1 Check 2 and checkonechecktwo are related search names for the JME freestyle meme. The appeal is the direct-to-camera rap performance: rhythmic head movement, expressive gestures and a confident portrait-led delivery. You can explore that performance style here using one authorized photo.",
          "Make your Check One Check Two-style video by uploading one clear photo, choosing a resolution and reviewing the quote before generating. This FaceOnTrend format runs for 14 seconds, accepts images up to 5 MB and offers 480P, 720P or 1080P. You can work in the browser without writing a custom prompt. Audio and visual results can vary between generations."
        ],
      },
    ],
    faqs: [
      { question: "Does FaceOnTrend give me commercial music rights for JME videos?", answer: sharedRightsGuidance },
      { question: "How quickly is the 14-second JME performance generated?", answer: "Fourteen seconds describes the resulting video, not its processing time. Completion depends on the queue, model workload, provider availability, and the task's current state. There is no guaranteed fixed-minute turnaround." },
      { question: "How is my JME source image handled?", answer: sharedPrivacyGuidance },
    ],
  },
  "halloween-dance-ai": {
    heading: "Build a Halloween group dance from up to five photos",
    paragraphs: [
      "Halloween Dance is the collection's ensemble format. Upload between one and five subjects and the template arranges them into a 12-second spooky group performance, preserving the supplied image order as the cast grows. The 9:16 result is available in 480P, 720P, or 1080P and combines seasonal styling with synchronized choreography, working naturally for Halloween posts, costume reveals, friend-group edits, party invitations, TikTok, Reels, and Shorts.",
      "Each source must be a JPG, PNG, or WEBP file no larger than 5 MB. Choose clear, well-lit images with the subject's important identifying features visible. For a choreography-heavy template, photos that show more of each subject's overall appearance can give the model useful context, but they do not guarantee exact footwork or anatomy in every frame. Keep the intended left-to-right character order in mind when selecting multiple files. This format differs from the single-subject dance pages by coordinating a group, so consistency across lighting, crop, and image quality can help the cast read as one scene.",
    ],
    sections: [
      {
        heading: "Where the Halloween Dance Trend Comes From",
        paragraphs: [
          "Halloween group dances are a seasonal short-form format: a cast in costume performs the same synchronized choreography together in a single vertical frame. The recognizable appeal is the group sync itself. When every performer hits the same steps at the same time inside one spooky-but-playful scene, the result reads instantly in a feed, even before sound is turned on. That is why the format keeps reappearing every October across TikTok, Reels, and Shorts, and why group-sync dance videos continue to be remade with new casts, new costumes, and new AI tools each season.",
          "The template reproduces that structure with AI. One private reference video guides the choreography, the timing, and the scene, while your uploaded photos supply the cast. The model creates a new performance around your subjects rather than pasting their faces onto the reference performers, so the group, the costumes, and the details come from your uploads instead of from someone else's footage. Because every run is a fresh creation, results vary between generations.",
          "The format suits costume reveals, friend-group edits, party invitations, character showcases, and any Halloween content where a coordinated group reads better than a solo shot. The vertical 9:16 frame holds a full lineup of dancers, which is exactly the composition short-form feeds favor.",
        ],
      },
      {
        heading: "Inside the 12-Second Halloween Dance",
        paragraphs: [
          "The Halloween Dance template is built around a 12-second, reference-led group performance. The reference video supplies movement timing, camera guidance, and the choreography for a Halloween-themed dance, while your uploaded photos determine who performs it. You can watch the demo to see the source performance; exact cuts, individual gestures, and moment-by-moment timing are not guaranteed in a generated result.",
          "The goal is a coordinated dance with one to five uploaded subjects. Each subject's movement is adapted to its visible appearance and, where applicable, its species and anatomy. The reference helps guide the performance without fixing the exact sequence of shots or promising identical choreography in every output. Positions, gestures, and scene details can vary between generations.",
          "The number of photos you upload changes the size of the cast, not the duration or the resolution.",
        ],
      },
      {
        heading: "How to Choose Photos for a Halloween Group Dance",
        paragraphs: [
          "Upload between one and five photos. Every file must be a JPG, PNG, or WEBP image no larger than 5 MB, and each photo becomes one member of the cast. Choose clear, well-lit images where the subject's important identifying features are unobstructed, and avoid heavy occlusion, strong blur, or accessories that hide the face. Because the choreography involves the whole body, photos that show more of each subject's overall appearance, ideally a full-body or three-quarter view, give the model more useful context than a tight face crop.",
          "Upload order matters. The template preserves the order in which you supply the images as the cast grows, so select your files in the left-to-right cast order you want to see on screen. Keeping lighting, framing, and image quality consistent across all photos helps the group read as one scene rather than a mix of unrelated shots.",
          "Costumes in the photo are the costumes in the video: the model recreates the scene from what your uploads show. Clear, well-lit costume details survive the generation better than dark or cluttered ones, though no image guarantees that every outfit detail or dance movement is reproduced exactly. The same guidance applies to pets, toys, and illustrated characters, whose movements are adapted to their own anatomy instead of being turned into humans.",
        ],
      },
    ],
    faqs: [
      { question: "How many people can I include in the Halloween Dance?", answer: "You can upload between one and five photos, and each photo becomes one member of the cast. A single image leads the scene, while several images create a fuller group composition. The configured duration stays 12 seconds regardless of how many subjects you include." },
      { question: "Can I make a Halloween dance with just one photo?", answer: "Yes. With one upload the subject leads the scene on their own, and the same synchronized choreography, 12-second duration, and vertical format still apply." },
      { question: "Does photo upload order affect the dancers?", answer: "Yes. The template preserves the order in which you supply the images as the cast grows, so select and upload your files in the left-to-right cast order you want to see on screen." },
      { question: "What kind of Halloween costumes work best?", answer: "Choose photos where the costume, its colors, and the subject's key features are clearly visible and well lit. The model recreates the scene from what the photo shows, though exact costume details are not guaranteed in every frame." },
      { question: "Can I use pet or animated character photos?", answer: "Yes. People, pets, toys, and illustrated characters are all supported. Dance movements are adapted to each subject's species and anatomy, so a pet stays a pet instead of being turned into a person." },
      { question: "How long is the finished Halloween Dance video?", answer: "The finished video is 12 seconds in a 9:16 vertical frame, available in 480P, 720P, or 1080P." },
      { question: "Will every dancer follow the same choreography?", answer: "The reference video guides one synchronized group choreography for the whole cast, so all subjects follow the same sequence. Because each generation is a new creation around your uploads, individual positions and movements can vary between runs and are not reproduced frame by frame from the reference." },
      { question: "What happens to my credits if generation fails?", answer: "Charged credits are returned to your balance when a generation definitively fails. On templates that offer the One-Time Pass, failed generations may be retried instead, and payment refunds are subject to the Refund Policy." },
    ],
  },
  "millionaire-ai": {
    heading: "What Is the Millionaire Get a Job AI Format?",
    paragraphs: [
      "Millionaire AI is a 13-second comedy skit built around a simple escalation: the main subject raises a phone or suitable object, asks how to become a millionaire, hears the blunt answer to get a job, and reacts with offended confusion before typing back. The reference-led sequence keeps the joke compact and recognizable while adapting gestures to the uploaded subject. Its 480P, 720P, or 1080P 9:16 output fits TikTok, Reels, Shorts, meme accounts, reaction posts, and lighthearted money or career content where a complete setup and punchline need to land quickly. The short-form remixes work as phone-reaction jokes: creators cast themselves, pets or characters in the same setup, then let the pause after the blunt advice do the work.",
      "Supply one JPG, PNG, or WEBP image up to 5 MB. A clear, well-lit subject with unobstructed identifying features gives the model the best available reference. Since the scene includes object handling and expressive reactions, an image that shows the subject's upper body and general appearance may be more informative than an extreme close-up, though it cannot guarantee flawless hands or exact motion. The prompt can adapt the joke for people, pets, animated characters, toys, and other subjects. Unlike Window Peeper's single visual reveal, Millionaire AI follows a short narrative sequence with a question, response, and visible reaction.",
    ],
    aliases: ["Get a Job Meme", "How to Become a Millionaire in 30 Days", "Millionaire AI Trend"],
    sections: [
      {
        heading: "How to Make a Millionaire AI Skit",
        subsections: [
          { heading: "Upload the person asking for advice", paragraph: "Add one clear photo of the subject who will raise the phone and react. An upper-body shot gives the model context for the gesture." },
          { heading: "Pick a resolution for the phone skit", paragraph: "Select 480P, 720P or 1080P for the 13-second cut and review the credit quote. A One-Time Pass uses 720P." },
          { heading: "Generate and check the punchline", paragraph: "Watch the question, pause and offended reaction before downloading the vertical video." },
        ],
      },
    ],
    faqHeading: "Millionaire Get a Job AI FAQ",
    faqs: [
      { question: "Who asks the millionaire question?", answer: "The person or character in your one uploaded photo raises the phone and asks the question. The reply comes from the phone side of the skit." },
      { question: "Can I cast a friend as the voice that says Get a Job?", answer: "There is one slot, for the character holding the phone. The template has no separate voice or second performer slot." },
      { question: "Can my dog be the aspiring millionaire?", answer: "Yes. A clear photo of one pet can supply the lead. The phone and typing gestures are adapted to its anatomy." },
      { question: "Does the Millionaire skit have sound?", answer: "Sound is enabled. The prompt sets up the question and blunt reply, and generated delivery and timing can vary." },
      { question: "How long is the Get a Job reaction sequence?", answer: "The phone question, reply and typing reaction fit into one 13-second vertical clip." },
    ],
  },
  "bulin-47-ai": {
    heading: "What Is the Bulin 47 Street Freestyle AI Format?",
    paragraphs: [
      "Bulin 47 turns one recognizable subject into the central performer of a 15-second freestyle sequence. The reference guides shoulder bounces, gestures, head turns, timing, camera framing, and street-performance energy while the model creates new footage around the uploaded character. The result is configured for 480P, 720P, or 1080P in a 9:16 frame, making it a natural fit for TikTok, Reels, Shorts, rap-page edits, character showcases, and energetic social posts that need more movement than a static portrait reveal. The TikTok street-freestyle format invites music and meme creators to put a new lead in the middle of the performance. The shoulder rhythm and the crowd close to the action make the performer easy to spot even in a quick feed scroll.",
      "Upload one JPG, PNG, or WEBP image up to 5 MB. Use a well-lit source with the subject's main identifying features, outfit, colors, or markings clearly visible. Because this is a full performance template, a photo that communicates the subject's overall appearance can be more useful than a tightly cropped face, although no image can guarantee perfect anatomy or choreography. The action is adapted for people, animals, toys, and illustrated or game characters without automatically turning non-human subjects into realistic humans. Bulin 47 differs from the timed dance-remake pages through its freestyle emphasis, surrounding performance atmosphere, and rap-oriented stage presence.",
    ],
    aliases: ["Bulin 47 Freestyle", "Bulin 47 Dance", "Bulin 47 AI Trend"],
    sections: [
      {
        heading: "How to Make a Bulin 47 AI Freestyle",
        subsections: [
          { heading: "Upload the lead freestyler", paragraph: "Use one clear image that shows both the face and outfit or, for a pet, its distinctive markings and body shape." },
          { heading: "Choose the freestyle resolution", paragraph: "Set 480P, 720P or 1080P for the 15-second performance and check the credit quote. A One-Time Pass uses 720P." },
          { heading: "Generate and preview the performance", paragraph: "Review the head turns, shoulder bounces and hand gestures through the clip before downloading." },
        ],
      },
    ],
    faqHeading: "Bulin 47 Street Freestyle AI FAQ",
    faqs: [
      { question: "Which Bulin 47 performer does my photo replace?", answer: "Your image defines the central freestyler. The other people are part of the surrounding scene and have no upload slots." },
      { question: "Can an animal or illustrated character lead the freestyle?", answer: "Yes. Use one authorized image that clearly shows the subject. The prompt adapts the gestures to the subject’s anatomy and appearance." },
      { question: "Is Bulin 47 AI a choreographed group dance?", answer: "The featured role follows a freestyle with shoulder bounces, head turns and rhythmic gestures. The crowd supplies the performance setting." },
      { question: "Does the Bulin 47 freestyle play with audio?", answer: "Sound is enabled. Exact audio and its sync with movement can vary between outputs." },
      { question: "How long is the street freestyle?", answer: "The Bulin 47 remake is configured as a 15-second, vertical 9:16 performance." },
    ],
  },
  "bad-times-ai": {
    heading: "Follow the Bad Times choreography in one continuous take",
    paragraphs: [
      "Bad Times uses its original motion reference to guide a single subject through a continuous 15-second dance performance. The template follows the source choreography, rhythm, framing, and camera guidance while generating new footage around the uploaded character instead of pasting a face onto the reference performer. Output is available in 480P, 720P, or 1080P in a vertical 9:16 frame, with the credit price shown per resolution in the generator. It is designed for TikTok, Reels, Shorts, dance-trend posts, character edits, and social clips where recognizable movement matters more than cinematic scene changes.",
      "Provide one JPG, PNG, or WEBP file up to 5 MB. Pick a clear, well-lit image with unobstructed facial or identifying features and enough visual information to understand the subject's appearance. Since the template depends on sustained body movement, a source that shows more than an extreme close-up is recommended, but it does not guarantee exact anatomy or flawless dance motion. People, animals, toys, and stylized characters are adapted according to their physical design. The format follows one uninterrupted choreography sequence in a vertical frame, so the result reads as a single continuous performance rather than a montage of scenes.",
    ],
    faqs: [
      { question: "Can I commercially publish a Bad Times dance?", answer: sharedRightsGuidance },
      { question: "How long does the 15-second Bad Times video take to process?", answer: "Fifteen seconds is the final video's duration, not a delivery estimate. Queue conditions, model processing, provider availability, and task state determine the wait, so no fixed generation time is promised." },
      { question: "Is my Bad Times dance photo stored permanently?", answer: sharedPrivacyGuidance },
      { question: "What should my Bad Times photo look like?", answer: "Pick a clear, well-lit JPG, PNG, or WEBP image up to 5 MB with the subject's facial or identifying features unobstructed. Because the dance involves sustained full-body movement, a photo that also shows the subject's body, clothing, and overall appearance gives the model more useful context than an extreme close-up. No source image guarantees exact anatomy or flawless dance motion." },
      { question: "What are the Bad Times video specifications?", answer: "The configured result is 15 seconds in a vertical 9:16 frame, available in 480P, 720P, or 1080P. The credit price follows the resolution: 100 Credits at 480P, 250 Credits at 720P, and 700 Credits at 1080P, and the exact charge is shown in the generator before you generate." },
      { question: "Which subjects can perform the Bad Times dance?", answer: "People, pets, toys, and illustrated characters are all supported. The choreography is adapted to the subject's species and anatomy, so a pet stays a pet instead of being turned into a person." },
      { question: "How is Bad Times different from the other dance templates?", answer: "Bad Times follows one uninterrupted choreography sequence in a 15-second vertical format. Bulin 47 is a 15-second freestyle street performance, and Dime Dime Baby is a 9-second dance walk. All three use the site's resolution-based credit pricing." },
      { question: "Does the Bad Times video include audio?", answer: "Yes. Audio is part of the configured format alongside the vertical 9:16 frame, though a particular soundtrack or exact synchronization is not guaranteed." },
    ],
  },
  "ai-arrest-ai": {
    heading: "What Is the AI Arrest Prank Format?",
    paragraphs: [
      "AI Arrest creates a fictional, non-bloody police arrest sequence with one uploaded subject as the lead. Across 8 seconds, the staged scene moves from an approach and detention at dusk to an escort toward a visible police car, then finishes with the subject entering the rear passenger area. The 480P, 720P, or 1080P 9:16 result is framed as a harmless screen performance rather than documentary footage or a depiction of a real incident. It can work for TikTok, Reels, Shorts, prank-style fiction, character scenarios, and dramatic social edits when the fictional context remains clear. In TikTok and Reels remakes, creators cast themselves in a staged police-car reveal. The dusk lighting, approaching officers and visible police car make the action readable in a few seconds. Present your edit as fiction if you share it.",
      "Upload one authorized JPG, PNG, or WEBP image up to 5 MB. Choose a clear, well-lit subject whose key facial, species, costume, or character features are not hidden. A source that shows the subject's broader appearance can give the model more context for walking and entering the vehicle, but it cannot guarantee perfect movement. The prompt adapts the scene gently for pets and non-human characters and prohibits harm, blood, weapons, humiliation, and distress. Unlike the site's dance formats, AI Arrest follows a narrative action sequence with a defined destination and cinematic dusk setting.",
    ],
    aliases: ["AI Police Arrest", "AI Arrest Prank", "AI Arrested Trend"],
    sections: [
      {
        heading: "How to Make an AI Arrest Prank Video",
        subsections: [
          { heading: "Upload the lead in the police-car scene", paragraph: "Use one authorized photo of the subject who is approached and escorted. A clear upper-body view helps identify them throughout." },
          { heading: "Choose a resolution for the dusk scene", paragraph: "Select 480P, 720P or 1080P for the 8-second clip and check the quote before generating. A One-Time Pass uses 720P." },
          { heading: "Generate and review the staged arrest", paragraph: "Preview the approach, walk to the car and rear-seat ending, then download the clip." },
        ],
      },
    ],
    faqHeading: "AI Arrest Prank FAQ",
    faqs: [
      { question: "Does my photo play an officer or the person being escorted?", answer: "Your photo casts the person the officers escort. There is no separate upload slot for either officer." },
      { question: "Where does the AI Arrest clip end?", answer: "The scene ends with the lead in the rear passenger area of the police car after the officers escort them across the dusk-lit scene." },
      { question: "Can a pet be the lead in the police-car scene?", answer: "Yes. Use one clear pet photo. The template calls for a gentle, fictional sequence adapted to the animal." },
      { question: "How much of the arrest scene fits into the clip?", answer: "The approach, walk and car entry are staged in an 8-second, vertical 9:16 video. The exact timing of each beat can vary." },
      { question: "How should I label the police-car clip when posting it?", answer: "Describe it as an AI-generated skit so viewers can tell the staged police encounter is fictional." },
    ],
  },
  "dime-dime-baby-ai": {
    heading: "Recreate the Dime Dime Baby dance walk",
    paragraphs: [
      "Dime Dime Baby is a 9-second vertical performance centered on one subject moving through a dance-walk sequence. The reference video guides choreography, timing, gestures, camera angles, and party-hall energy while the model creates a new rendition around the uploaded character. Output is 480P, 720P, or 1080P in 9:16, suitable for TikTok, Reels, Shorts, dance-trend participation, playful character posts, and quick before-and-after edits. The real demo on the page shows the template's established pacing before you choose to buy or generate.",
      "Upload one front-facing JPG, PNG, or WEBP image up to 5 MB. The subject should be clear, well lit, and recognizable, with important facial or identifying features unobstructed. Because walking and dance movement involve the whole performer, a source that also shows the subject's body, clothing, shape, or distinctive markings can provide useful context, but no source guarantees perfect steps or anatomy. The sequence adapts movement for humans, animals, toys, and animated characters while preserving their visual type. Compared with Bulin 47's freestyle performance, Dime Dime Baby follows a shorter, more specifically timed dance walk.",
    ],
    sections: [
      {
        heading: "The Dime Dime Baby Dance Trend",
        paragraphs: [
          "The Dime Dime Baby format is a compact dance walk: one performer steps through a rhythmic walk with the body moving to the beat, framed in a vertical shot with casual party styling around them. Its recognizable features are the single-dancer setup, the steady stepping rhythm, and the way the whole performance fits inside a few seconds. Unlike group formats that depend on synchronized casts, this one only needs one subject, which is part of why it works so well as a short-form format.",
          "Nine seconds is enough for a complete hook, a recognizable walk, and a clean finish, which makes the result easy to place on TikTok, Reels, and Shorts. The single-dancer structure also suits playful subjects, because pets, toys, and funny characters can step through the same walk while keeping their own visual type instead of being turned into people.",
          "With FaceOnTrend, the trend format is recreated around your own authorized photo. The private reference video sets the choreography, timing, gestures, and camera, while the model builds a new rendition around your subject. You are not reusing anyone else's footage, and you must have rights to the photo and likeness you upload.",
        ],
      },
      {
        heading: "What Happens in the 9-Second Dance",
        paragraphs: [
          "The Dime Dime Baby template is a nine-second, single-subject dance walk. Its reference video provides guidance for the walk's timing, gestures, and camera treatment, while your photo supplies the subject. The playable demo shows the source performance, but the generated result is not guaranteed to repeat every motion or camera change at exactly the same moment.",
          "The intended result emphasizes a recognizable subject performing a short rhythmic dance walk rather than a longer freestyle or group routine. Audio generation is enabled for this template, but neither a particular soundtrack nor exact synchronization with a specific song is guaranteed.",
          "Your generated video recreates this 9-second structure around the subject you upload, in a vertical 9:16 frame at 480P, 720P, or 1080P. It does not reproduce the reference frame by frame, so the exact gestures, pacing details, and small movements can differ in every run.",
        ],
      },
      {
        heading: "Which Photo Works Best for Dime Dime Baby?",
        paragraphs: [
          "Upload one clear, front-facing JPG, PNG, or WEBP image up to 5 MB. The subject should be well lit and recognizable, with facial or identifying features unobstructed. Because the dance walk involves the whole performer, a photo that also shows the subject's body, clothing, shape, or distinctive markings gives the model more useful context than an extreme close-up of the face.",
          "Avoid heavy blur, strong occlusion, and busy backgrounds that compete with the subject, since the model recreates the scene from what the photo shows. A pet, toy, or animated character works the same way a person does: the movement is adapted to the subject's species and anatomy, and the subject keeps its own visual type. No source image guarantees perfect steps, exact clothing, or flawless anatomy in the result.",
          "For comparison, Bulin 47 is a 15-second freestyle street performance with stage energy, while the Halloween Dance coordinates a group of up to five subjects. Dime Dime Baby is the single-subject option: one photo, one dancer, a specifically timed 9-second dance walk.",
        ],
      },
    ],
    faqs: [
      { question: "What is the Dime Dime Baby AI dance?", answer: "Dime Dime Baby is a 9-second, single-subject dance-walk format. A private reference video guides the choreography, timing, gestures, and camera framing, and the model creates a new vertical rendition around the subject you upload." },
      { question: "How many photos do I need?", answer: "Exactly one. The template places a single uploaded subject at the center of the performance." },
      { question: "Should I upload a portrait or a full-body photo?", answer: "A photo that shows the subject's body and clothing tends to work best, because the dance walk involves the whole performer. Keep it front-facing, clear, and well lit, with important features unobstructed. No image can guarantee perfect steps or anatomy." },
      { question: "Can I create the dance with a pet photo?", answer: "Yes. People, pets, toys, and illustrated characters are all supported. The movement is adapted to the subject's species and anatomy, so a pet stays a pet instead of being turned into a person." },
      { question: "Does the 9-second video include audio?", answer: "Yes. Audio is part of the configured format, alongside the vertical 9:16 frame." },
      { question: "How is Dime Dime Baby different from Bulin 47?", answer: "Dime Dime Baby is a shorter, specifically timed 9-second dance walk with one subject, while Bulin 47 is a 15-second freestyle street performance with a different stage atmosphere. Both are vertical formats." },
      { question: "Can I post the generated video on TikTok or Reels?", answer: "The vertical 9:16 output is designed for short-form platforms including TikTok and Reels. You still need rights to the uploaded photo and likeness, and FaceOnTrend does not grant rights to third-party music or other protected material." },
      { question: "What happens if my Dime Dime Baby video fails?", answer: "Charged credits are returned to your balance when a generation definitively fails. On templates that offer the One-Time Pass, failed generations may be retried instead, and payment refunds are subject to the Refund Policy." },
    ],
  },
  "gemini-rain-couple-ai": {
    heading: "Bring two subjects together in a cinematic rain scene",
    paragraphs: [
      "Gemini Rain Couple uses exactly two authorized photos to create a 5-second interaction on a city street at night. For two consenting adult humans, the scene may use a gentle embrace and affectionate glances. If either subject is an animal, illustrated figure, toy, or other non-human character, the prompt switches to a warm, family-safe companionship moment rather than assuming romance. Blue and cyan night lighting, golden streetlights, wet reflections, falling rain, and soft background bokeh shape the 480P, 720P, or 1080P 9:16 result for TikTok, Reels, Shorts, paired character edits, friendship posts, or cinematic mood pieces.",
      "Upload two JPG, PNG, or WEBP files, each no larger than 5 MB. Image 1 and Image 2 identify the two central subjects, so both should be clear, well lit, and free from heavy occlusion. Similar image quality and useful views of each subject's appearance can support continuity, but cannot guarantee flawless interaction or identity preservation. A private reference video guides the scene layout, camera movement, lighting, and pacing, while both characters' appearances come only from the two identity images; the template does not perform a traditional face swap. That two-subject structure makes it distinct from every single-subject and choreography-led format in the collection.",
    ],
    faqs: [
      { question: "Can I use a Gemini Rain Couple scene commercially?", answer: sharedRightsGuidance },
      { question: "How long does the two-photo rain scene take to generate?", answer: "The resulting rain scene is 5 seconds long. Processing time depends on the queue, two-image moderation and model processing, provider availability, and task status; no fixed turnaround is guaranteed." },
      { question: "Are both Gemini Rain Couple photos saved?", answer: sharedPrivacyGuidance },
    ],
  },
  "coffee-making-ai": {
    heading: "What Is the Duo Coffee Making AI Format?",
    paragraphs: [
      "Coffee Making AI is a comedy meme video generator for a kitchen coffee-making scene. Upload Character A first and Character B second. The private reference video guides the room, the coffee routine, the camera, and the timing, while each photo keeps its own identity. It fits two people, a dog and a cat, or other pets and illustrated characters. The frame is a vertical 15-second 9:16 video available in 480P, 720P, or 1080P, starting at 100 Credits. The exact price for your chosen resolution is shown in the generator before you generate. Pet accounts and comedy creators put unlikely pairs behind the counter in short-form remakes. The joke is the serious teamwork applied to an ordinary cup of coffee.",
      "Use two JPG, PNG, or WEBP images, each up to 5 MB. Clear, well-lit views help the model keep faces, fur, markings, and clothing consistent while the pair follows the reference video's coffee-making actions. A dog stays a dog and a cat stays a cat; gestures adapt to anatomy instead of turning an animal into a person. Choose a photo that shows the face and enough of the upper body for the countertop gestures. Both subjects stay in their assigned roles as the routine progresses. Use authorized photos, then check the finished clip to see how the two movements line up around the cup.",
    ],
    aliases: ["Duo Coffee", "AI Dog Making Coffee", "Coffee Fail"],
    sections: [
      {
        heading: "How to Make a Duo Coffee AI Video",
        subsections: [
          { heading: "Cast the left and right baristas", paragraph: "Add one photo for Character A on the left and a separate photo for Character B on the right." },
          { heading: "Check the quote for the kitchen clip", paragraph: "Choose 480P, 720P or 1080P with Credits for the 15-second video and confirm the displayed price. A One-Time Pass uses 720P." },
          { heading: "Generate, then review both baristas", paragraph: "Preview how the two subjects move through the coffee routine, then download the finished clip." },
        ],
      },
    ],
    faqHeading: "Duo Coffee Making AI FAQ",
    faqs: [
      { question: "Which photo becomes each barista?", answer: "Image 1 casts Character A on the left. Image 2 casts Character B on the right. Use a separate photo for each." },
      { question: "Can I make coffee with a pet or a friend?", answer: "Yes. The left and right roles can be two people, two pets or a mix. Use one authorized photo for each role." },
      { question: "Do I need a picture of my own kitchen or coffee machine?", answer: "The prepared reference guides the kitchen, equipment and coffee routine. Both upload slots are for the cast." },
      { question: "Does my coffee-making video come with sound?", answer: "The template generates the kitchen performance with audio turned off." },
      { question: "How long is the two-barista clip?", answer: "The coffee routine is configured as a 15-second vertical video." },
    ],
  },
  "jisoo-addicted-dance-ai": {
    heading: "What Is the Jisoo Addicted Dance Trend?",
    paragraphs: [
      "The Jisoo Addicted Dance trend is a viral hallway duet centered on two synchronized dancer roles. On FaceOnTrend, Dancer 1 (Jisoo) maps to the black-haired role in the reference video, while Dancer 2 (Rosé) maps to the blonde-haired role. Upload either role or both: each box is optional, but at least one photo is required. The template produces a 15- or 23-second vertical video in 480P, 720P, or 1080P at 9:16. The 15-second option costs 100 / 250 / 700 Credits for 480P / 720P / 1080P; the 23-second option costs 153 / 383 / 1073 Credits. The exact charge is shown before generation. This is an unofficial fan remake and is not affiliated with any artist or label.",
      "Use one or two JPG, PNG, or WEBP images, each up to 5 MB. A clear view of the face, hair or fur, and clothing helps keep each subject recognizable. People, pets, toys, and illustrated characters can lead the clip, and a non-human subject keeps its own species. If you upload one photo, NanoAPI maps it only to the dancer box you selected and does not assign a replacement to the other role. Photos go through safety checks, are cleaned up after success or a definitive failure, and the finished video stays in private storage for authorized download. Deletion requests follow the Privacy Policy. Publish only when you have rights to every photo and likeness. Bad Times, Dime Dime Baby, and Halloween Dance are the nearby dance formats.",
    ],
    aliases: [
      "Jisoo Addicted Dance Challenge",
      "Jisoo and Rosé Addicted Dance",
      "ADDICTED Dance Trend",
      "Chaesoo Dance",
    ],
    sections: [
      {
        heading: "How to Make a Jisoo Addicted Dance AI Video",
        subsections: [
          { heading: "1. Upload Your Photos", paragraph: "Choose Dancer 1 (Jisoo), Dancer 2 (Rosé), or both. Use a clear photo for every dancer role you want to replace." },
          { heading: "2. Generate the Dance", paragraph: "Choose the 15- or 23-second version and your resolution, then generate the video. The template maps each uploaded subject to the matching role in the reference dance." },
          { heading: "3. Download Your Video", paragraph: "When generation finishes, preview the completed 15- or 23-second dance and use the available download option to save it." },
        ],
      },
      {
        heading: "Create the Jisoo and Rosé Addicted Dance With Your Photos",
        paragraphs: [
          "Use one photo to take over a single dancer role, or upload two photos to place yourself and a friend into the duet. Dancer 1 (Jisoo) controls the black-haired role, and Dancer 2 (Rosé) controls the blonde-haired role, so you decide exactly which person appears in each position.",
        ],
      },
      {
        heading: "What Happens in the Jisoo Addicted Dance Video?",
        paragraphs: [
          "The reference-led video presents a coordinated two-person dance in a vertical hallway composition. The selected subjects follow the movement, timing, and role positions of the reference clip while retaining the recognizable appearance supplied by each uploaded photo.",
        ],
      },
      {
        heading: "What Photos Work Best for the Jisoo Addicted Dance AI?",
        paragraphs: [
          "Choose a clear, well-lit photo with one recognizable subject per upload. Keep the face, hair or fur, and defining features visible, and avoid heavy blur or objects covering the subject. A full or partial body view can provide useful clothing and pose context, but you do not need to photograph yourself in a hallway or recreate the dance pose beforehand.",
        ],
      },
    ],
    faqHeading: "Jisoo Addicted Dance AI FAQ",
    faqs: [
      { question: "Can I use a Jisoo Addicted Dance video commercially?", answer: sharedRightsGuidance },
      { question: "How long does the hallway dance take to generate?", answer: "The finished dance is 15 or 23 seconds long. The 15-second option costs 100 / 250 / 700 Credits for 480P / 720P / 1080P; the 23-second option costs 153 / 383 / 1073 Credits, and the exact price is shown in the generator before you generate. Processing time is separate from output length and depends on the live queue, model processing, provider availability, and the task's status. FaceOnTrend does not promise a fixed number of minutes." },
      { question: "Are the dance photos saved?", answer: sharedPrivacyGuidance },
      { question: "Which photo controls each dancer?", answer: "Dancer 1 (Jisoo) controls the black-haired role, and Dancer 2 (Rosé) controls the blonde-haired role. Both upload boxes are optional, but you must upload at least one photo. With one photo, only the selected dancer role is mapped to that subject." },
      { question: "What are the Jisoo Addicted Dance video specifications?", answer: "The configured result is 15 or 23 seconds in a vertical 9:16 frame, available in 480P, 720P, or 1080P. The 15-second option costs 100 / 250 / 700 Credits for 480P / 720P / 1080P; the 23-second option costs 153 / 383 / 1073 Credits." },
      { question: "Is this an official artist video?", answer: "No. This is an unofficial fan remake and is not affiliated with the artists, their labels, or the source recording. The page does not ask the model to preserve a celebrity identity. Motion comes from the configured reference clip, and you must have rights to every photo you upload." },
    ],
  },
  "first-time-in-a-fancy-cafe-ai": {
    heading: "A fancy-cafe seating mix-up from one or two photos",
    paragraphs: [
      "First Time in a Fancy Cafe is a 21-second comedy in one continuous cafe shot. Image 1 is the guest who starts on the tiny wall table. Image 2, if you add it, is the guest who walks in and sits on the bench. The reference clip carries the motion, while a short role-mapping instruction keeps each uploaded subject assigned to the matching character. The frame is vertical 9:16 in 480P, 720P, or 1080P, starting at 140 Credits. The exact price for 720P and 1080P is shown in the generator before you generate. Any sound comes from the reference ambience rather than a named commercial track.",
      "Use one or two JPG, PNG, or WEBP images, each up to 5 MB. Image 1 should show the subject on the table, and Image 2 should show the guest who knows the bench. Clear, well-lit views help keep faces, fur, markings, and clothing consistent while the reference supplies the action. A dog stays a dog and an illustrated character keeps its design. Photos are processed for safety checks, cleaned up after success or a definitive failure, and the finished video stays in private storage for authorized download. Publish only when you have rights to every photo and likeness. Coffee Making AI, Window Peeper, and Millionaire AI are the nearby comedy formats.",
    ],
    sections: [
      {
        heading: "What Is the First Time in a Fancy Cafe Trend?",
        paragraphs: [
          "The First Time in a Fancy Cafe trend is a short visual comedy about someone entering an elegant cafe without understanding how the seating works. The main character treats a tiny wall table or unusual surface as the place to sit. Another guest then walks in, uses the bench normally, and quietly reveals the mistake. The awkward realization is the punchline: the first guest has tried to look confident in a setting they do not understand, only to discover the correct seat a moment later.",
          "The format is also known as Your First Time in a Fancy Cafe, the Fancy Cafe AI Trend, First Time at a Fancy Cafe, and the Fancy Coffee Shop Trend. These names describe the same basic setup: an unfamiliar upscale cafe, a seating misunderstanding, and a final reaction that turns the scene into a relatable meme rather than a polished lifestyle video.",
        ],
      },
      {
        heading: "How to Make a First Time in a Fancy Cafe AI Video",
        paragraphs: [
          "Step 1 — Upload Your Photo. Choose one clear image for the guest who begins on the table. You can add a second photo for the person who walks into the cafe and sits on the bench.",
          "Step 2 — Generate the Video. Once generation is available, select your output settings and let the template place the uploaded subjects into the First Time in a Fancy Cafe scene. You do not need to write a prompt or edit the reference video yourself.",
          "Step 3 — Download Your Video. When the generation finishes, preview the result and use the available download option to save your completed fancy cafe video.",
        ],
      },
      {
        heading: "What Happens in the First Time in a Fancy Cafe Video?",
        paragraphs: [
          "The video opens with the first guest already settled on the small table as if it were a normal seat. Their confident pose makes the misunderstanding clear without needing an explanation. A second guest enters the cafe, notices the room, and sits on the actual bench.",
          "That ordinary action exposes the mistake. The first guest realizes how the seating is meant to work, reacts to the awkward moment, and changes position. The contrast between the elegant cafe setting and the simple social error gives the First Time in a Fancy Cafe video its comedy.",
        ],
      },
      {
        heading: "What Photo Works Best for the Fancy Cafe AI Template?",
        paragraphs: [
          "Use a clear, well-lit photo with one recognizable subject in each uploaded image. Keep the face or other defining features visible, and avoid heavy blur, sunglasses, hands, or objects covering important details when possible. A photo that includes some clothing and body context can also help the subject remain recognizable through the seated movement.",
          "You do not need to take the photo inside a cafe. The cafe setting, camera angle, and actions come from the video template. Image 1 supplies the guest who starts on the table. Image 2 is optional and supplies the guest who walks in and sits on the bench.",
        ],
      },
    ],
    faqHeading: "First Time in a Fancy Cafe AI FAQ",
    faqs: [
      { question: "What is the First Time in a Fancy Cafe trend?", answer: "It is a short comedy format in which a guest visiting an elegant cafe misunderstands the seating, sits on a small table, and realizes the mistake after another person enters and uses the bench normally." },
      { question: "How do I make a First Time in a Fancy Cafe AI video?", answer: "Upload one clear photo, optionally add a second person, choose the available output settings, and generate the template. Once the result is ready, preview it and use the available download option." },
      { question: "Can I use two photos?", answer: "Yes. Image 1 is the guest who starts on the tiny wall table. Image 2 is optional and is the guest who walks in and sits on the bench. Upload the files in that order." },
      { question: "What photo should I upload?", answer: "Use a clear, well-lit image with one recognizable subject and visible defining features. Avoid heavy blur or anything covering the face when possible. The photo does not need a cafe background because the template supplies the setting and action." },
      { question: "Do I need an AI prompt?", answer: "No. The scene, character roles, and reference action are already configured by the template, so there is no prompt field for you to complete." },
      { question: "How long is the generated video?", answer: "The finished cafe video is 21 seconds long. It costs 140 Credits at 480P, 350 Credits at 720P, or 980 Credits at 1080P, and the exact price is shown in the generator before you generate. Processing time depends on the live queue, model processing, provider availability, and the task's status. FaceOnTrend does not promise a fixed number of minutes." },
      { question: "Is there a First Time in a Fancy Cafe CapCut template?", answer: "This page provides an AI recreation and video generator rather than an official CapCut template. You upload your own photo and use the configured AI scene instead of editing a CapCut project." },
      { question: "What is the First Time in a Fancy Cafe AI prompt?", answer: "It refers to the instructions that define the cafe scene and the two character roles. You do not need to write or paste that prompt because the template already contains the required configuration." },
    ],
  },
};

export function getTemplateEditorialContent(templateId: string): TemplateEditorialContent | undefined {
  return templateEditorialContent[templateId];
}
