import type {
  CaptionPack,
  ContentIdea,
  DurationSeconds,
  HookStyle,
  Language,
  Platform,
  ScriptBeat,
  ScriptData,
  ScriptTone,
  StoryboardScene,
  VideoFormat,
} from "@/types/studio";
import { buildHashtagSlug, createId, formatSrtTime } from "./utils";

export const NICHE_OPTIONS = [
  "Tech & AI Tips",
  "Personal Finance",
  "Productivity & Study",
  "Mobile Filmmaking",
  "Motivation & Mindset",
  "Small Business",
  "Fitness & Health",
  "Islamic Reminders",
] as const;

export const FORMAT_OPTIONS: Array<{ value: VideoFormat; label: string }> = [
  { value: "tips", label: "Quick Tips" },
  { value: "tutorial", label: "Mini Tutorial" },
  { value: "listicle", label: "Top 3 List" },
  { value: "myth-bust", label: "Myth vs Fact" },
  { value: "comparison", label: "Before / After" },
  { value: "story", label: "Micro Story" },
];

export const HOOK_STYLE_OPTIONS: Array<{ value: HookStyle; label: string }> = [
  { value: "curiosity", label: "Curiosity Gap" },
  { value: "bold-claim", label: "Bold Claim" },
  { value: "mistake", label: "Common Mistake" },
  { value: "story", label: "Mini Story" },
];

export const TONE_OPTIONS: Array<{ value: ScriptTone; label: string }> = [
  { value: "energetic", label: "Energetic" },
  { value: "educational", label: "Educational" },
  { value: "conversational", label: "Conversational" },
  { value: "cinematic", label: "Cinematic" },
];

export const DURATION_OPTIONS: DurationSeconds[] = [15, 30, 45, 60];

interface IdeaParams {
  niche: string;
  keyword: string;
  platform: Platform;
  language: Language;
  format: VideoFormat;
  duration: DurationSeconds;
  seedOffset?: number;
}

export function generateIdeasLocally(params: IdeaParams): ContentIdea[] {
  const subject = params.keyword.trim() || params.niche;
  const now = new Date().toISOString();
  const offset = params.seedOffset ?? 0;

  const templates: Record<
    Language,
    Array<{
      title: (s: string) => string;
      hook: (s: string) => string;
      angle: string;
      cta: string;
    }>
  > = {
    en: [
      {
        title: (s) => `3 Free ${s} Moves Most Beginners Miss`,
        hook: (s) => `Stop guessing with ${s} — these 3 zero-cost moves save hours.`,
        angle: "Fast listicle with clear on-screen numbers and one immediate takeaway.",
        cta: "Save this checklist and comment 'STEP' if you want Part 2.",
      },
      {
        title: (s) => `The ${s} Mistake Costing You Reach`,
        hook: (s) => `If your ${s} posts stall under 500 views, check this first.`,
        angle: "Problem-diagnosis frame comparing the weak habit against the clean fix.",
        cta: "Follow for practical daily breakdowns.",
      },
      {
        title: (s) => `${s} on a Phone: Complete 30-Second Workflow`,
        hook: (s) => `No laptop, no paid tools — just your phone and this ${s} workflow.`,
        angle: "Proof-first mobile tutorial suited for Android/budget creators.",
        cta: "Share this with a friend building from their phone.",
      },
      {
        title: (s) => `Myths About ${s} You Should Drop Today`,
        hook: (s) => `Everybody repeats this ${s} advice — here is what actually works.`,
        angle: "High-retention myth-bust using split-screen or bold text contrast.",
        cta: "Comment which myth surprised you most.",
      },
      {
        title: (s) => `How to Turn One ${s} Idea Into 5 Posts`,
        hook: (s) => `Never run out of content — stretch one ${s} idea into a full week.`,
        angle: "Systemized repurposing template across Shorts and TikTok.",
        cta: "Bookmark this so you can reuse it on Sunday.",
      },
      {
        title: (s) => `Before vs After Fixing Your ${s} Hook`,
        hook: (s) => `Watch how changing just the first 2 seconds upgrades ${s}.`,
        angle: "Direct side-by-side comparison demonstrating retention impact.",
        cta: "Try this rewrite on your next upload.",
      },
    ],
    ur: [
      {
        title: (s) => `${s} کے لیے 3 مفت طریقے جو لوگ نظر انداز کرتے ہیں`,
        hook: (s) => `اگر آپ ${s} سیکھ رہے ہیں تو یہ 3 مفت ٹپس آپ کا وقت بچا سکتی ہیں۔`,
        angle: "مختصر اور واضح فہرست جس میں اسکرین پر بڑے حروف اور عملی مثالیں ہوں۔",
        cta: "اس ویڈیو کو محفوظ کریں اور اگلے حصے کے لیے کمنٹ میں لکھیں: اگلا۔",
      },
      {
        title: (s) => `${s} میں وہ ایک غلطی جو ویوز روک دیتی ہے`,
        hook: (s) => `کیا آپ کا ${s} کنٹینٹ آگے نہیں بڑھ رہا؟ پہلی وجہ یہ ہو سکتی ہے۔`,
        angle: "غلطی اور اس کے فوری حل کا سیدھا موازنہ۔",
        cta: "مزید آسان ویڈیوز کے لیے فالو کریں۔",
      },
      {
        title: (s) => `صرف موبائل سے ${s} کا مکمل ورک فلو`,
        hook: (s) => `نہ لیپ ٹاپ، نہ مہنگے ٹولز — صرف موبائل سے ${s} شروع کریں۔`,
        angle: "کم بجٹ کریئیٹرز کے لیے قدم بہ قدم موبائل گائیڈ۔",
        cta: "اس دوست کے ساتھ شیئر کریں جو موبائل سے کام کر رہا ہے۔",
      },
      {
        title: (s) => `${s} کے بارے میں 2 مشہور غلط فہمیاں`,
        hook: (s) => `ہر کوئی ${s} کے بارے میں یہی کہتا ہے، لیکن اصل حقیقت مختلف ہے۔`,
        angle: "تیز رفتار حقیقت بمقابلہ غلط فہمی فارمیٹ۔",
        cta: "کمنٹ میں بتائیں آپ کو کون سی بات نئی لگی۔",
      },
      {
        title: (s) => `ایک ${s} آئیڈیا سے 5 شارٹ ویڈیوز کیسے بنائیں`,
        hook: (s) => `کنٹینٹ ختم ہونے کی فکر چھوڑیں، ایک ہی ${s} آئیڈیا پورے ہفتے استعمال کریں۔`,
        angle: "یوٹیوب شارٹس اور ٹک ٹاک کے لیے ری پرپزنگ سسٹم۔",
        cta: "بعد میں دیکھنے کے لیے اس پوسٹ کو بک مارک کریں۔",
      },
      {
        title: (s) => `${s} کی پہلی 3 سیکنڈ کی ہک کیسے بہتر بنائیں`,
        hook: (s) => `صرف شروعات کی ایک لائن بدلنے سے ${s} ویڈیو زیادہ لوگ دیکھتے ہیں۔`,
        angle: "پہلے اور بعد کی واضح مثالیں اسکرین ٹیکسٹ کے ساتھ۔",
        cta: "اگلی ویڈیو میں یہ طریقہ ضرور آزمائیں۔",
      },
    ],
    "roman-ur": [
      {
        title: (s) => `${s} Ke 3 Free Tareeqay Jo Beginners Miss Karte Hain`,
        hook: (s) => `${s} mein apna time waste karna band karo — ye 3 free moves try karo.`,
        angle: "Fast listicle with punchy Roman Urdu captions and bold number overlays.",
        cta: "Is video ko save kar lo aur Part 2 ke liye comment mein 'NEXT' likho.",
      },
      {
        title: (s) => `${s} Ki Ek Galti Jo Views Rok Deti Hai`,
        hook: (s) => `Agar aap ki ${s} videos grow nahi ho rahin to pehle ye check karo.`,
        angle: "Direct mistake-to-fix breakdown built for quick mobile viewing.",
        cta: "Roz practical tips ke liye follow kar lena.",
      },
      {
        title: (s) => `Sirf Mobile Se ${s} Ka Complete Workflow`,
        hook: (s) => `Na laptop chahiye na paid app — sirf Android phone se ${s} banao.`,
        angle: "Zero-budget creator walkthrough tailored for phone-first workflows.",
        cta: "Ye us dost ko send karo jo mobile se start kar raha hai.",
      },
      {
        title: (s) => `${s} Ke Baare Mein Common Myths Jo Galat Hain`,
        hook: (s) => `Sab log ${s} ke baare mein ye bolte hain, magar asli baat kuch aur hai.`,
        angle: "High-retention myth vs reality contrast with crisp text cues.",
        cta: "Comment mein batao pehle aap kis myth ko sach samajhte thay.",
      },
      {
        title: (s) => `Ek ${s} Idea Se 5 Reels/Shorts Kaise Banayein`,
        hook: (s) => `Roz naya idea sochnay ki zaroorat nahi — ek ${s} topic se poora hafta cover karo.`,
        angle: "Practical repurposing blueprint for Shorts and TikTok consistency.",
        cta: "Isko save karke Sunday planning mein use karo.",
      },
      {
        title: (s) => `${s} Ka Weak Hook vs Strong Hook`,
        hook: (s) => `Dekho sirf pehle 3 seconds change karne se ${s} video kitni better lagti hai.`,
        angle: "Before/after comparison demonstrating instant visual and verbal clarity.",
        cta: "Apni agli upload mein ye hook formula zaroor test karo.",
      },
    ],
  };

  const pool = templates[params.language];
  const results: ContentIdea[] = [];

  for (let i = 0; i < 5; i++) {
    const pick = pool[(i + offset) % pool.length];
    results.push({
      id: createId("idea"),
      title: pick.title(subject),
      hook: pick.hook(subject),
      angle: pick.angle,
      niche: params.niche,
      platform: params.platform,
      language: params.language,
      format: params.format,
      estimatedDuration: params.duration,
      cta: pick.cta,
      saved: false,
      createdAt: now,
      source: "local-template",
    });
  }

  return results;
}

interface ScriptParams {
  topic: string;
  language: Language;
  platform: Platform;
  hookStyle: HookStyle;
  tone: ScriptTone;
  durationSeconds: DurationSeconds;
  cta: string;
  variation?: number;
}

export function generateScriptLocally(params: ScriptParams): ScriptData {
  const topic = params.topic.trim() || "Mobile Content Creation";
  const variation = params.variation ?? 0;
  const target = params.durationSeconds;

  const hookBank: Record<Language, Record<HookStyle, string[]>> = {
    en: {
      curiosity: [
        `Nobody talks about this simple shortcut for ${topic} — watch what happens in the next ${target} seconds.`,
        `Here is the quiet upgrade that makes ${topic} feel effortless.`,
      ],
      "bold-claim": [
        `You do not need expensive gear for ${topic} — you need a repeatable system.`,
        `This single change can double the clarity of your ${topic} videos.`,
      ],
      mistake: [
        `Most creators ruin ${topic} in the first three seconds — here is how to fix it.`,
        `Stop making this common ${topic} mistake before your next upload.`,
      ],
      story: [
        `Last month I tried doing ${topic} with only a phone and zero budget — here is what actually worked.`,
        `I wasted hours on ${topic} until one small workflow flip changed everything.`,
      ],
    },
    ur: {
      curiosity: [
        `${topic} کا یہ آسان طریقہ بہت کم لوگ بتاتے ہیں — اگلے ${target} سیکنڈ دھیان سے دیکھیں۔`,
        `ایک چھوٹی سی تبدیلی جو ${topic} کو واقعی آسان بنا سکتی ہے۔`,
      ],
      "bold-claim": [
        `${topic} کے لیے مہنگے سیٹ اپ کی ضرورت نہیں، بس ایک درست سسٹم چاہیے۔`,
        `یہ ایک قدم آپ کے ${topic} کنٹینٹ کو فوراً بہتر بنا دے گا۔`,
      ],
      mistake: [
        `زیادہ تر لوگ ${topic} کی شروعات میں یہی بڑی غلطی کرتے ہیں۔`,
        `اگلی ویڈیو سے پہلے ${topic} کی یہ غلطی ضرور ٹھیک کر لیں۔`,
      ],
      story: [
        `میں نے بغیر پیسے اور صرف موبائل سے ${topic} شروع کیا — یہ چیزیں واقعی کام آئیں۔`,
        `${topic} پر گھنٹے ضائع کرنے کے بعد مجھے یہ سادہ طریقہ ملا۔`,
      ],
    },
    "roman-ur": {
      curiosity: [
        `${topic} ka ye simple shortcut bohat kam log batate hain — agle ${target} seconds dekho.`,
        `Ek chhoti si trick jo ${topic} ko kaafi easy bana deti hai.`,
      ],
      "bold-claim": [
        `${topic} ke liye mehnga setup zaroori nahi — ek clean system kaafi hai.`,
        `Sirf ye ek change aap ke ${topic} content ko instantly sharp bana dega.`,
      ],
      mistake: [
        `Zyada tar creators ${topic} mein pehle 3 seconds mein ye galti kar dete hain.`,
        `Apni agli upload se pehle ${topic} ki ye mistake zaroor fix karo.`,
      ],
      story: [
        `Maine zero budget aur sirf Android phone se ${topic} try kiya — ye cheez kaam aayi.`,
        `${topic} pe ghante waste karne ke baad ye simple workflow game changer laga.`,
      ],
    },
  };

  const bodyCount = target === 15 ? 2 : target === 30 ? 3 : 4;
  const bodyBank: Record<Language, string[][]> = {
    en: [
      [
        `First, strip away extra clutter around ${topic} and focus on one clear promise for the viewer.`,
        `Second, keep each shot moving every two to three seconds with short on-screen keywords.`,
        `Third, deliver one specific action step the viewer can try immediately on their phone.`,
        `Finally, review your pacing once without sound so your captions carry the full story.`,
      ],
      [
        `Step one: write the ending takeaway before you write your intro line for ${topic}.`,
        `Step two: pair each spoken sentence with one matching visual cue or text highlight.`,
        `Step three: cut any pause longer than half a second so momentum never drops.`,
        `Step four: reuse the same structure across three topics to build consistent speed.`,
      ],
    ],
    ur: [
      [
        `پہلا قدم: ${topic} میں صرف ایک واضح پیغام رکھیں اور غیر ضروری باتیں نکال دیں۔`,
        `دوسرا قدم: ہر دو سے تین سیکنڈ بعد اسکرین ٹیکسٹ یا زاویہ بدلتے رہیں تاکہ توجہ بنی رہے۔`,
        `تیسرا قدم: ناظر کو ایک ایسا عملی کام بتائیں جو وہ فوراً اپنے موبائل پر کر سکے۔`,
        `آخری قدم: آواز بند کر کے ویڈیو دیکھیں تاکہ یقین ہو جائے کہ کیپشنز خود کہانی سمجھا رہے ہیں۔`,
      ],
      [
        `سب سے پہلے ${topic} کا اصل نتیجہ ایک سادہ جملے میں لکھیں۔`,
        `اس کے بعد ہر جملے کے لیے اسکرین پر دکھانے والا ایک واضح منظر طے کریں۔`,
        `بے جا وقفے کاٹ دیں تاکہ رفتار تیز اور دلچسپ رہے۔`,
        `اسی ڈھانچے کو تین مختلف موضوعات پر دہرائیں تاکہ کام تیز ہو سکے۔`,
      ],
    ],
    "roman-ur": [
      [
        `Pehla step: ${topic} mein sirf ek clear message rakho, extra filler hata do.`,
        `Doosra step: har 2 se 3 seconds mein screen text ya angle change karo taake retention rahe.`,
        `Teesra step: viewer ko ek practical action do jo woh abhi apne mobile pe try kar sake.`,
        `Last step: video ko mute karke check karo ke captions se poori baat samajh aa rahi hai ya nahi.`,
      ],
      [
        `Step 1: ${topic} ki script start karne se pehle uska main takeaway ek line mein likho.`,
        `Step 2: har spoken point ke sath ek matching visual ya bold text cue rakho.`,
        `Step 3: lambe pauses trim kar do taake pacing smooth aur crisp lage.`,
        `Step 4: same structure ko 3 different ideas mein repeat karo aur speed double karo.`,
      ],
    ],
  };

  const defaultCtas: Record<Language, string> = {
    en: "Save this script template and follow for more zero-budget creator workflows.",
    ur: "اس اسکرپٹ ٹیمپلیٹ کو محفوظ کر لیں اور مزید آسان ٹپس کے لیے فالو کریں۔",
    "roman-ur": "Is template ko save kar lo aur aur zero-budget creator workflows ke liye follow karo.",
  };

  const toneNoteMap: Record<ScriptTone, string> = {
    energetic: "Keep vocal energy crisp with quick pauses before key numbers.",
    educational: "Speak slightly slower on step names and hold text cues for 2 seconds.",
    conversational: "Deliver like a voice note to a friend — natural rhythm, no radio voice.",
    cinematic: "Leave a brief 0.4s beat after the hook and pair with subtle ambient audio.",
  };

  const hooks = hookBank[params.language][params.hookStyle];
  const hook = hooks[variation % hooks.length];
  const bodyLines = bodyBank[params.language][variation % bodyBank[params.language].length].slice(
    0,
    bodyCount
  );
  const cta = params.cta.trim() || defaultCtas[params.language];

  const hookDuration = target === 15 ? 3 : 4;
  const ctaDuration = target === 15 ? 3 : 4;
  const bodyPool = target - hookDuration - ctaDuration;
  const stepDur = Math.max(3, Math.floor(bodyPool / bodyLines.length));

  const beats: ScriptBeat[] = [];
  let cursor = 0;

  beats.push({
    id: createId("beat"),
    label: "Hook",
    timeRange: `0-${hookDuration}s`,
    text: hook,
  });
  cursor += hookDuration;

  bodyLines.forEach((line, idx) => {
    const end = idx === bodyLines.length - 1 ? target - ctaDuration : cursor + stepDur;
    beats.push({
      id: createId("beat"),
      label: `Point ${idx + 1}`,
      timeRange: `${cursor}-${end}s`,
      text: line,
    });
    cursor = end;
  });

  beats.push({
    id: createId("beat"),
    label: "CTA",
    timeRange: `${target - ctaDuration}-${target}s`,
    text: cta,
  });

  const fullNarration = beats.map((b) => b.text).join("\n\n");
  const platformLabel =
    params.platform === "tiktok"
      ? "Keep captions above TikTok's bottom overlay."
      : params.platform === "youtube-shorts"
      ? "Keep key text inside the center 4:5 Shorts safe zone."
      : "Keep captions centered to stay safe on both Shorts and TikTok.";

  return {
    topic,
    language: params.language,
    platform: params.platform,
    hookStyle: params.hookStyle,
    tone: params.tone,
    durationSeconds: target,
    hook,
    beats,
    cta,
    fullNarration,
    pacingNote: `${toneNoteMap[params.tone]} ${platformLabel}`,
    variation,
    updatedAt: new Date().toISOString(),
  };
}

export function generateStoryboardFromScript(script: ScriptData): StoryboardScene[] {
  const cameraCues = [
    "Tight selfie frame / punch-in zoom",
    "Over-the-shoulder phone screen recording",
    "Clean desk B-roll, slow slide left",
    "Split screen comparison (Before / After)",
    "Close-up gesture with bold kinetic text",
    "Medium shot looking straight at lens",
  ];

  const visualPrompts: Record<Language, string[]> = {
    en: [
      `Bold opening frame introducing "${script.topic}" with clean studio lighting and high-contrast caption card.`,
      `Cut to real phone workflow demonstration highlighting the first key takeaway clearly.`,
      `Quick B-roll montage or screen capture reinforcing step clarity with subtle zoom.`,
      `Side-by-side comparison visual showing the weak approach vs the cleaner method.`,
      `Closing frame with checklist recap and subtle pointer toward save/follow button.`,
    ],
    ur: [
      `"${script.topic}" کا واضح تعارف — صاف روشنی اور اسکرین پر بڑا اردو عنوان۔`,
      `موبائل اسکرین ریکارڈنگ یا ہاتھ کے قریب کا شاٹ جو پہلا اہم نکتہ دکھائے۔`,
      `تیز بی رول کلپ اور اہم الفاظ کی ہائی لائٹ کے ساتھ وضاحت۔`,
      `پہلے اور بعد کی سادہ موازنہ اسکرین تاکہ فرق فوراً نظر آئے۔`,
      `آخری فریم میں خلاصہ اور فالو یا محفوظ کرنے کی سادہ علامت۔`,
    ],
    "roman-ur": [
      `"${script.topic}" ka strong opening shot — clean lighting aur bold Roman Urdu text card.`,
      `Phone screen recording ya clean desk shot jo pehla point visually prove kare.`,
      `Quick B-roll clip aur dynamic text highlight ke sath step explanation.`,
      `Before/After split visual taake difference 1 second mein clear ho.`,
      `Clean closing frame checklist recap aur save/follow prompt ke sath.`,
    ],
  };

  return script.beats.map((beat, idx) => {
    const match = beat.timeRange.match(/(\d+)-(\d+)/);
    const durationSeconds = match ? Math.max(2, Number(match[2]) - Number(match[1])) : 5;
    const shortText =
      beat.text.split(/[.!؟—]/)[0]?.trim().slice(0, 44) || beat.label;
    const promptList = visualPrompts[script.language];
    const visualPrompt =
      idx === 0
        ? promptList[0]
        : idx === script.beats.length - 1
        ? promptList[4]
        : promptList[1 + ((idx - 1) % 3)];

    return {
      id: createId("scene"),
      sceneNumber: idx + 1,
      title: beat.label,
      durationSeconds,
      visualPrompt,
      cameraCue: cameraCues[idx % cameraCues.length],
      onScreenText: shortText,
      narration: beat.text,
    };
  });
}

interface CaptionParams {
  topic: string;
  niche: string;
  language: Language;
  platform: Platform;
  scriptNarration?: string;
}

export function generateCaptionPackLocally(params: CaptionParams): CaptionPack {
  const topic = params.topic.trim() || "Short-Form Video Workflow";
  const nicheSlug = buildHashtagSlug(params.niche);
  const topicSlug = buildHashtagSlug(topic.split(/\s+/).slice(0, 2).join(""));

  const langHashtags: Record<Language, string[]> = {
    en: ["#ContentCreator", "#CreatorTips", "#MobileEditing"],
    ur: ["#UrduTech", "#UrduCreators", "#PakistanCreators"],
    "roman-ur": ["#RomanUrdu", "#PakistaniCreator", "#UrduTips"],
  };

  const broad = ["#Shorts", "#TikTokTips", "#ViralShorts", "#ShortFormVideo"];
  const niche = [`#${nicheSlug}`, `#${topicSlug}`, "#CreatorWorkflow", "#ZeroBudget"];
  const regionLanguage = langHashtags[params.language];
  const primaryTags = [...broad.slice(0, 2), ...niche.slice(0, 2), regionLanguage[0]].join(" ");

  let youtubeTitle = "";
  let youtubeDescription = "";
  let tiktokCaption = "";
  let pinnedComment = "";

  if (params.language === "ur") {
    youtubeTitle = `${topic} | آسان موبائل طریقہ`;
    youtubeDescription = `${topic} کے لیے یہ سادہ اور مفت طریقہ اپنی اگلی شارٹ ویڈیو میں آزمائیں۔\n\nنوٹ: یہ کیپشن لوکل ڈیمو ٹیمپلیٹ انجن سے تیار کیا گیا ہے — پبلش کرنے سے پہلے اپنی مرضی کے مطابق ترمیم کریں۔\n\n${primaryTags}`;
    tiktokCaption = `${topic} — بغیر مہنگے ٹولز کے مکمل سادہ گائیڈ۔ محفوظ کریں! ${primaryTags}`;
    pinnedComment = `آپ اگلی ویڈیو کس موضوع پر دیکھنا چاہتے ہیں؟ کمنٹ میں لکھیں!`;
  } else if (params.language === "roman-ur") {
    youtubeTitle = `${topic} | Zero-Budget Mobile Guide`;
    youtubeDescription = `${topic} ko simple aur fast tareeqay se karne ka practical workflow.\n\nNote: Ye draft local demo template engine ne banaya hai — upload se pehle review kar lein.\n\n${primaryTags}`;
    tiktokCaption = `${topic} — sirf phone se simple workflow. Save kar lo aur try karo! ${primaryTags}`;
    pinnedComment = `Next video kis topic pe chahiye? Comment mein batao!`;
  } else {
    youtubeTitle = `${topic} — Simple Zero-Budget Workflow`;
    youtubeDescription = `A clean, mobile-first breakdown for ${topic} with no paid tools required.\n\nNote: Drafted by the local template engine (no external AI API). Edit to match your voice before publishing.\n\n${primaryTags}`;
    tiktokCaption = `Making ${topic} simpler from a phone. Save this checklist for your next upload. ${primaryTags}`;
    pinnedComment = `Which step are you trying first? Drop it below.`;
  }

  // Generate SRT preview from narration lines or fallback
  const lines = (params.scriptNarration?.trim() || `${youtubeTitle}\n${tiktokCaption}`)
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  let cursor = 0;
  const srtPreview = lines
    .slice(0, 6)
    .map((line, index) => {
      const dur = Math.max(3, Math.min(7, Math.ceil(line.split(/\s+/).length / 2.5)));
      const start = formatSrtTime(cursor);
      const end = formatSrtTime(cursor + dur);
      cursor += dur;
      return `${index + 1}\n${start} --> ${end}\n${line}`;
    })
    .join("\n\n");

  return {
    language: params.language,
    platform: params.platform,
    youtubeTitle: youtubeTitle.slice(0, 95),
    youtubeDescription,
    tiktokCaption,
    pinnedComment,
    srtPreview,
    hashtags: {
      broad,
      niche,
      regionLanguage,
    },
    updatedAt: new Date().toISOString(),
  };
}
