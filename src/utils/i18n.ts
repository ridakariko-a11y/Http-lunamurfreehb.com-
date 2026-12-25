import type { LanguageCode } from '../types/letter';

export interface CopyDict {
  dir: 'ltr' | 'rtl';
  brand: string;
  myLetters: string;
  heroEnvelopeLabel: string;
  heroTitleStart: string;
  heroTitleEm: string;
  heroTitleEnd: string;
  heroSubtitle: string;
  heroCta: string;
  tryBtn: string;
  copyEditBtn: string;
  examplesHeading: string;
  examplesSub: string;
  galaxyBadge: string;
  galaxyHeading: string;
  galaxySub: string;
  galaxySeeExample: string;
  galaxyMakeOne: string;
  ritualHeading: string;
  ritualSub: string;
  step1Title: string;
  step1Body: string;
  step1Caption: string;
  step2Title: string;
  step2Body: string;
  step2Caption: string;
  step3Title: string;
  step3Body: string;
  step3Save: string;
  knowHeading: string;
  knowBody: string;
  knowSub: string;
  notif1: string;
  notif2: string;
  nowLabel: string;
  filmHeading: string;
  filmBody: string;
  closingHeading: string;
  closingCta: string;
  closingHint: string;
  footerTagline: string;
  footerFreeNote: string;
  footerPython: string;
  stepEnvelope: string;
  stepLetter: string;
  stepGalaxy: string;
  whoIsItFor: string;
  tapLineHint: string;
  musicHeading: string;
  musicBirthday: string;
  musicLove: string;
  musicNone: string;
  openEnvelopeBtn: string;
  nextGalaxyBtn: string;
  writeLetterPlaceholder: string;
  yourNamePlaceholder: string;
  greetingPlaceholder: string;
  galaxyStudioTitle: string;
  addPhotoBtn: string;
  changePhotoBtn: string;
  galaxyStudioHint: string;
  galaxyNoPhotoHint: string;
  createFreeLinkBtn: string;
  skipLabel: string;
  openThisLabel: string;
  surpriseBtn: string;
  saveItBtn: string;
  replyTitle: string;
  replyPlaceholder: string;
  replySend: string;
  demoBack: string;
}

export const COPY: Record<LanguageCode, CopyDict> = {
  en: {
    dir: 'ltr',
    brand: 'Lunamora',
    myLetters: 'My letters',
    heroEnvelopeLabel: 'for you',
    heroTitleStart: 'Gift an',
    heroTitleEm: 'emotion',
    heroTitleEnd: ', not a message',
    heroSubtitle:
      "An animated love letter in one free link: an envelope with their name, your words and a finale. A gift that can't be lost, even if you're far away.",
    heroCta: 'Create an emotion',
    tryBtn: 'Try it yourself',
    copyEditBtn: 'Copy and edit',
    examplesHeading: 'See them live — then make yours',
    examplesSub:
      'Three finished emotions, one per occasion. Open one, touch it — then build your own straight from the example for free.',
    galaxyBadge: 'New',
    galaxyHeading: 'Galaxy of love',
    galaxySub:
      'Their face is made of “I love you” in every language on earth. First a galaxy they can spin with their finger. One tap, and the words fall into their portrait while their name writes itself below.',
    galaxySeeExample: 'See an example',
    galaxyMakeOne: 'Make one free',
    ritualHeading: 'One link — a small ritual',
    ritualSub: 'A minute from envelope to finale. Every step is made to be worth a screenshot.',
    step1Title: "The envelope doesn't open — it breaks",
    step1Body:
      'The name is written on paper by hand. The wax cracks into shards right under their finger.',
    step1Caption: 'crack',
    step2Title: 'The ink appears as they read',
    step2Body:
      'Your words surface word by word, as if written right now. You pick the handwriting and background melody.',
    step2Caption: '“Thank you for being you…”',
    step3Title: 'And it stays with them',
    step3Body:
      'The emotion lives at a free shareable link, and the “Save it” button puts the portrait into their gallery as a file to keep.',
    step3Save: 'Save it ↓',
    knowHeading: "You'll know first",
    knowBody: 'Open your letters list anytime to see if it was opened and read the reply.',
    knowSub: '100% free — no accounts, no paywalls, everything saved right here.',
    notif1: 'Your emotion was opened',
    notif2: 'Reply: “thank you 🤍”',
    nowLabel: 'Lunamora · now',
    filmHeading: 'Film the reaction',
    filmBody: 'Record the reaction — with a face or without, up to you.',
    closingHeading: 'Everyone has hundreds of messages. Gift an emotion.',
    closingCta: 'Create an emotion',
    closingHint: 'the first version is ready before the tea gets cold',
    footerTagline: 'a free gift made of emotion',
    footerFreeNote: 'Free edition · no payment required',
    footerPython: 'Python Flask code',
    stepEnvelope: 'Envelope',
    stepLetter: 'Letter',
    stepGalaxy: 'Galaxy',
    whoIsItFor: 'Who is this letter for?',
    tapLineHint: 'Tap the line and write their name',
    musicHeading: 'Music in the background',
    musicBirthday: '🎂 Happy Birthday',
    musicLove: '💕 Love',
    musicNone: '🔇 No music',
    openEnvelopeBtn: 'Open the envelope',
    nextGalaxyBtn: 'Next: the galaxy →',
    writeLetterPlaceholder: 'Tap here and write your letter…',
    yourNamePlaceholder: 'your name',
    greetingPlaceholder: 'Dear',
    galaxyStudioTitle: 'A face made of stars',
    addPhotoBtn: '+ Add photo',
    changePhotoBtn: 'Change photo',
    galaxyStudioHint: 'The words will gather into the face from your photo',
    galaxyNoPhotoHint: 'No photo? The galaxy forms a glowing heart with their name.',
    createFreeLinkBtn: 'Create free link →',
    skipLabel: 'Skip',
    openThisLabel: 'open this',
    surpriseBtn: "tap, there's a surprise 🤍",
    saveItBtn: 'Save it ↓',
    replyTitle: 'Leave a reply',
    replyPlaceholder: 'thank you 🤍',
    replySend: 'Send reply',
    demoBack: 'this is a demo',
  },
  ar: {
    dir: 'rtl',
    brand: 'لونامورا',
    myLetters: 'رسائلي',
    heroEnvelopeLabel: 'لكِ أنتِ',
    heroTitleStart: 'أهدِ',
    heroTitleEm: 'شعوراً',
    heroTitleEnd: '، لا رسالة',
    heroSubtitle:
      'رسالة حب متحركة في رابط واحد مجاني: ظرف مختوم بالشمع باسم من تحب، كلماتك ومفاجأة بصرية لا تضيع حتى عن بُعد.',
    heroCta: 'اصنع شعوراً مجاناً',
    tryBtn: 'جرّبها بنفسك',
    copyEditBtn: 'انسخ وعدّل',
    examplesHeading: 'شاهدها حيّة — ثم اصنع نسختك',
    examplesSub: 'ثلاث تجارب مكتملة لكل مناسبة. افتح واحدة، المسها، ثم عدّلها باسم من تحب مجاناً.',
    galaxyBadge: 'جديد',
    galaxyHeading: 'مجرة الحب',
    galaxySub:
      'صورتها مصنوعة من عبارات «أحبك» بكل لغات العالم. أولاً مجرة تديرها بيدها، وبلمسة واحدة تتجمع الكلمات في صورتها ويكتب اسمها تحتها.',
    galaxySeeExample: 'شاهد المثال',
    galaxyMakeOne: 'اصنع واحدة مجاناً',
    ritualHeading: 'رابط واحد — طقس صغير',
    ritualSub: 'دقيقة واحدة من الظرف حتى النهاية. كل لحظة تستحق أن تُحفظ.',
    step1Title: 'الظرف لا يُفتح — بل يُكسر ختمه',
    step1Body: 'الاسم مكتوب بخط اليد على الورق، وينكسر الختم الشمعي إلى شظايا تحت إصبعك.',
    step1Caption: 'انكسار',
    step2Title: 'الحبر يظهر أثناء القراءة',
    step2Body: 'تظهر كلماتك كلمةً بكلمة وكأنها تُكتب الآن، مع اختيار الخط والموسيقى الهادئة.',
    step2Caption: '«شكراً لوجودك دائماً…»',
    step3Title: 'وتبقى معهم للذكرى',
    step3Body: 'تعيش الرسالة في رابط مجاني قابل للمشاركة، وزر «حفظها» ينزّلها كصورة في المعرض.',
    step3Save: 'احفظها ↓',
    knowHeading: 'ستكون أول من يعلم',
    knowBody: 'افتح قائمة رسائلك في أي وقت لترى حالة الفتح وتقرأ رد المستلم.',
    knowSub: 'مجاني بالكامل — بدون دفع أو اشتراكات.',
    notif1: 'تم فتح رسالتك',
    notif2: 'رد جديد: «شكراً لك 🤍»',
    nowLabel: 'لونامورا · الآن',
    filmHeading: 'صوّر ردة الفعل',
    filmBody: 'سجّل اللحظة الأولى حين يكسرون الختم — ستبقى ذكرى لا تُنسى.',
    closingHeading: 'الجميع لديهم مئات الرسائل. أهدِ شعوراً.',
    closingCta: 'اصنع شعوراً مجاناً',
    closingHint: 'أول نسخة جاهزة قبل أن يبرد الشاي',
    footerTagline: 'هدية مجانية مصنوعة من الشعور',
    footerFreeNote: 'نسخة مجانية بالكامل',
    footerPython: 'كود Python Flask',
    stepEnvelope: 'الظرف',
    stepLetter: 'الرسالة',
    stepGalaxy: 'المجرة',
    whoIsItFor: 'لمن هذه الرسالة؟',
    tapLineHint: 'اضغط على السطر واكتب اسمه',
    musicHeading: 'الموسيقى في الخلفية',
    musicBirthday: '🎂 عيد ميلاد سعيد',
    musicLove: '💕 حب رومانسي',
    musicNone: '🔇 بدون موسيقى',
    openEnvelopeBtn: 'افتح الظرف',
    nextGalaxyBtn: 'التالي: المجرة ←',
    writeLetterPlaceholder: 'اضغط هنا واكتب رسالتك…',
    yourNamePlaceholder: 'اسمك',
    greetingPlaceholder: 'عزيزي',
    galaxyStudioTitle: 'وجه مصنوع من النجوم',
    addPhotoBtn: '+ أضف صورة',
    changePhotoBtn: 'تغيير الصورة',
    galaxyStudioHint: 'ستتجمع كلمات «أحبك» لتشكّل ملامح الصورة المرفوعة',
    galaxyNoPhotoHint: 'بدون صورة؟ ستتجمع المجرة على شكل قلب مضيء باسم من تحب.',
    createFreeLinkBtn: 'إنشاء الرابط المجاني ←',
    skipLabel: 'تخطي',
    openThisLabel: 'افتحها',
    surpriseBtn: 'اضغط، هناك مفاجأة 🤍',
    saveItBtn: 'احفظها ↓',
    replyTitle: 'اترك رداً',
    replyPlaceholder: 'شكراً لك 🤍',
    replySend: 'إرسال الرد',
    demoBack: 'هذه نسخة تجريبية',
  },
  fr: {
    dir: 'ltr',
    brand: 'Lunamora',
    myLetters: 'Mes lettres',
    heroEnvelopeLabel: 'pour toi',
    heroTitleStart: 'Offrez une',
    heroTitleEm: 'émotion',
    heroTitleEnd: ', pas un message',
    heroSubtitle:
      'Une lettre animée dans un seul lien gratuit : une enveloppe à son nom, vos mots et un final magique qui ne se perd jamais.',
    heroCta: 'Créer une émotion',
    tryBtn: 'Essayer',
    copyEditBtn: 'Copier et éditer',
    examplesHeading: 'Voyez-les en direct — puis créez la vôtre',
    examplesSub: 'Trois émotions prêtes à ouvrir et personnaliser gratuitement.',
    galaxyBadge: 'Nouveau',
    galaxyHeading: "Galaxie d'amour",
    galaxySub:
      'Son visage fait de « je t’aime » dans toutes les langues. Tournez la galaxie, puis un clic rassemble les mots en portrait.',
    galaxySeeExample: 'Voir un exemple',
    galaxyMakeOne: 'Créer gratuitement',
    ritualHeading: 'Un lien — un petit rituel',
    ritualSub: 'Une minute de l’enveloppe au final.',
    step1Title: "L'enveloppe ne s'ouvre pas — elle se brise",
    step1Body: 'Le nom est écrit à la main. La cire se fissure sous le doigt.',
    step1Caption: 'crac',
    step2Title: "L'encre apparaît à la lecture",
    step2Body: 'Vos mots apparaissent un par un avec la mélodie choisie.',
    step2Caption: '« Merci d’être toi… »',
    step3Title: 'Et elle reste avec eux',
    step3Body: 'Partageable par lien gratuit et enregistrable en image.',
    step3Save: 'Enregistrer ↓',
    knowHeading: 'Vous saurez en premier',
    knowBody: 'Consultez vos lettres pour voir si elle a été ouverte et lire la réponse.',
    knowSub: '100% gratuit, sans paiement ni compte.',
    notif1: 'Votre émotion a été ouverte',
    notif2: 'Réponse : « merci 🤍 »',
    nowLabel: 'Lunamora · maintenant',
    filmHeading: 'Filmez la réaction',
    filmBody: 'Capturez l’instant où le sceau se brise.',
    closingHeading: "Tout le monde reçoit des centaines de messages. Offrez une émotion.",
    closingCta: 'Créer une émotion',
    closingHint: 'prête avant que le thé ne refroidisse',
    footerTagline: 'un cadeau gratuit fait d’émotion',
    footerFreeNote: 'Édition gratuite',
    footerPython: 'Code Python Flask',
    stepEnvelope: 'Enveloppe',
    stepLetter: 'Lettre',
    stepGalaxy: 'Galaxie',
    whoIsItFor: 'Pour qui est cette lettre ?',
    tapLineHint: 'Écrivez son prénom sur la ligne',
    musicHeading: 'Musique de fond',
    musicBirthday: '🎂 Joyeux anniversaire',
    musicLove: '💕 Amour',
    musicNone: '🔇 Sans musique',
    openEnvelopeBtn: "Ouvrir l'enveloppe",
    nextGalaxyBtn: 'Suivant : la galaxie →',
    writeLetterPlaceholder: 'Écrivez votre lettre ici…',
    yourNamePlaceholder: 'votre prénom',
    greetingPlaceholder: 'Chère',
    galaxyStudioTitle: "Un visage fait d'étoiles",
    addPhotoBtn: '+ Ajouter une photo',
    changePhotoBtn: 'Changer la photo',
    galaxyStudioHint: 'Les mots formeront le visage de votre photo',
    galaxyNoPhotoHint: 'Sans photo, la galaxie formera un cœur lumineux.',
    createFreeLinkBtn: 'Créer le lien gratuit →',
    skipLabel: 'Passer',
    openThisLabel: 'ouvrir',
    surpriseBtn: 'touche, il y a une surprise 🤍',
    saveItBtn: 'Enregistrer ↓',
    replyTitle: 'Laisser une réponse',
    replyPlaceholder: 'merci 🤍',
    replySend: 'Envoyer',
    demoBack: 'ceci est une démo',
  },
};
