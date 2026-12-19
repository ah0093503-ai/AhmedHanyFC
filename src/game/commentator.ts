import { Language } from './types';

export type CommentaryEvent =
  | 'kickoff'
  | 'derby_kickoff'
  | 'training_drill'
  | 'goal_home'
  | 'goal_away'
  | 'shot'
  | 'finesse_shot'
  | 'post'
  | 'save'
  | 'street_gk_throw'
  | 'skill'
  | 'tackle'
  | 'through_pass'
  | 'kick_in'
  | 'corner'
  | 'goal_kick'
  | 'fulltime_win'
  | 'fulltime_draw'
  | 'fulltime_loss';

export interface CommentaryLine {
  text: string;
  isHighlight: boolean;
}

const AR_LINES: Record<CommentaryEvent, string[]> = {
  kickoff: [
    'بسم الله الرحمن الرحيم! أهلاً بكم في سهرة الأبطال، الكرة الآن في الميدان!',
    'صافرة البداية تنطلق! كتيبة أحمد هاني جاهزة لكتابة التاريخ الليلة!',
  ],
  derby_kickoff: [
    'قمة القمم! الكابتن أحمد هاني ضد ذكي محمد وجهاً لوجه والمدرجات تشتعل حماساً!',
    'ديربي خاص الليلة بين أحمد هاني #10 وذكي محمد #9! من يحسم المواجهة؟!',
  ],
  training_drill: [
    'برافو يا كابتن! لمسة ممتازة في التدريب، استمر بنفس التركيز!',
    'أداء رائع في الحصة التدريبية! الجاهزية في أعلى مستوى!',
  ],
  goal_home: [
    'جوووووول! الله الله الله! يسعد مساكم يا سادة، هدف عالمي يشعل المدرجات!',
    'يا ربااااه! مستحيييل! قذيفة لا تُصد ولا تُرد، متعة كرة القدم يا حبيبي!',
    'جوووووول! بالروح والقلب، الكبار يظهرون دائماً في المواعيد الكبرى!',
  ],
  goal_away: [
    'هدف للمنافس! الكرة تعانق الشباك، لكن الرد قادم لا محالة!',
    'يا ساتر! يسجلون في هذه اللحظة، هيا يا أبطال للعودة السريعة!',
  ],
  shot: [
    'تسدييييدة! يا إلهي، كرة صاروخية كادت تمزق الشباك!',
    'تصويبة خطيرة! هل يفعلها الآن؟!',
  ],
  finesse_shot: [
    'لفّها بالقدم! قوس الموت يبحث عن الزاوية المستحيلة!',
    'يا سلام على الكرة المقوّسة، لمسة فنان!',
  ],
  post: [
    'آآآه يا القائم! الكرة ترفض الدخول، مش ممكن هذا الحظ!',
    'في العارضة! سنتيمترات قليلة تفصلنا عن هدف أسطوري!',
  ],
  save: [
    'تصدّي خرافي! حارس المرمى يتحول إلى أخطبوط في العرين!',
    'لا يُصدق! أنقذ مرماه من هدف محقق ببراعة كبيرة!',
  ],
  street_gk_throw: [
    'يا سلام! الحارس يمسك الكرة ويرميها ورا ضهره في الشارع، الصراع يشتعل من جديد!',
    'تصدّي ورمية ورا الضهر بنظام الجون المشترك! من يخطف الكرة الآن؟!',
  ],
  skill: [
    'يا ساتر! مراوغة ولا أروع، رقصهم بالكرة يا فنان!',
    'مهارة عالية! يمر من الرقابة بأسلوب الساحرين!',
  ],
  tackle: [
    'تدخل حاسم في التوقيت المثالي! استخلاص نظيف للكرة!',
    'قطع رائع للكرة! دفاع صلب لا يمر منه أحد!',
  ],
  through_pass: [
    'تمريرة حريرية في العمق! يا سلام على الرؤية العبقرية!',
    'بينية قاتلة تضرب كل خطوط الدفاع!',
  ],
  kick_in: [
    'أوت بالقدم على الطريقة الخماسية! تنفيذ سريع للكرة من الخط الجانبي!',
  ],
  corner: [
    'ركلة ركنية! هل تأتي العرضية المتقنة بهدف في الشباك؟!',
  ],
  goal_kick: [
    'ضربة مرمى! الحارس يبني الهجمة من الخلف بالقدم!',
  ],
  fulltime_win: [
    'صافرة النهاية! رسمياً أحمد هاني إف سي يحسم القمة بانتصار تاريخي!',
    'مبروك يا أبطال! ليلة استثنائية وانتصار مستحق عن جدارة!',
  ],
  fulltime_draw: [
    'نهاية مثيرة بالتعادل! مباراة تليق بقمة الكبار!',
  ],
  fulltime_loss: [
    'تنتهي المواجهة! أداء قتالي والعودة أقوى في المباراة القادمة!',
  ],
};

const EN_LINES: Record<CommentaryEvent, string[]> = {
  kickoff: [
    'Kickoff under the lights! AhmedHanyFC are ready to put on a show!',
  ],
  derby_kickoff: [
    'THE BIG DERBY! Captain Ahmed Hany vs Zaki Mohamed in front of a roaring crowd!',
  ],
  training_drill: [
    'Sharp touch in training! Keep that rhythm going!',
  ],
  goal_home: [
    'GOOOAAAL! Unstoppable strike! The stadium erupts for AhmedHanyFC!',
    'WHAT A GOAL! Pure magic into the back of the net!',
  ],
  goal_away: [
    'Goal for the opposition! Time for an instant response!',
  ],
  shot: [
    'THUNDERBOLT! What a strike from range!',
  ],
  finesse_shot: [
    'Curled toward the far corner! Pure class on the ball!',
  ],
  post: [
    'OFF THE WOODWORK! Inches away from a wonder goal!',
  ],
  save: [
    'UNBELIEVABLE SAVE! The keeper denies a certain goal!',
  ],
  street_gk_throw: [
    'Saved! The keeper spins and heaves the ball backward over his head into the street!',
  ],
  skill: [
    'Filthy skill move! Leaves the defender behind!',
  ],
  tackle: [
    'Textbook tackle! Wins possession cleanly!',
  ],
  through_pass: [
    'Visionary through ball slicing right through the defense!',
  ],
  kick_in: [
    'Futsal kick-in from the touchline — played sharp with the foot!',
  ],
  corner: [
    'Corner kick won! Who gets on the end of this delivery?!',
  ],
  goal_kick: [
    'Goal kick — building calmly from the back!',
  ],
  fulltime_win: [
    'FULL TIME! Victory sealed for AhmedHanyFC in front of a roaring crowd!',
  ],
  fulltime_draw: [
    'FULL TIME! A thrilling battle ends all square!',
  ],
  fulltime_loss: [
    'Full time! A close battle — ready for the immediate rematch!',
  ],
};

function pickRandom(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)] ?? arr[0];
}

export class ChaoualiCommentator {
  private enabled = true;
  private voiceEnabled = true;
  private volume = 0.85;
  private lang: Language = 'ar';
  private lastCallMs = 0;
  private currentText = '';
  private currentIsHighlight = false;
  private clearAtMs = 0;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech errors
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVoiceEnabled(voice: boolean) {
    this.voiceEnabled = voice;
    if (!voice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (
      this.volume <= 0.005 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public setLanguage(lang: Language) {
    this.lang = lang;
  }

  public trigger(event: CommentaryEvent, playerName?: string) {
    if (!this.enabled) return;
    const now = performance.now();
    const isUrgent =
      event === 'goal_home' ||
      event === 'goal_away' ||
      event === 'kickoff' ||
      event === 'derby_kickoff' ||
      event === 'fulltime_win' ||
      event === 'fulltime_draw' ||
      event === 'fulltime_loss';

    if (!isUrgent && now - this.lastCallMs < 2800) {
      return;
    }

    const pool = this.lang === 'ar' ? AR_LINES[event] : EN_LINES[event];
    let text = pickRandom(pool);

    if (event === 'goal_home' && playerName) {
      if (this.lang === 'ar') {
        if (/ahmed/i.test(playerName)) {
          text =
            'جوووووول! الله الله الله! القائد أحمد هاني يفعلها ويشعل المدرجات! يسعد مساكم يا سادة!';
        } else if (/zaki/i.test(playerName)) {
          text =
            'جوووووول! ذكي محمد يطلق قذيفة رائعة في الشباك ويهز المدرجات!';
        } else if (/ibrahim/i.test(playerName)) {
          text =
            'جوووووول! إبراهيم ربيع يتألق ويسجل هدفاً عالمياً في المقص!';
        } else if (/messi/i.test(playerName)) {
          text =
            'جوووووول! ميسي الساحر لا يرحم! باليسرى القاتلة في الشباك، يا ربااااه!';
        } else if (/ronaldo/i.test(playerName)) {
          text =
            'جوووووول! صاروخ من رونالدو! لا تتركوا له شبراً واحداً، سيييي!';
        } else if (/neymar/i.test(playerName)) {
          text =
            'جوووووول! نيمار يرقص السامبا ويهز الشباك! متعة كرة القدم يا حبيبي!';
        }
      } else {
        text = `GOOOAAAL! ${playerName.toUpperCase()} buries it! What a finish!`;
      }
    } else if (event === 'goal_away' && playerName) {
      if (this.lang === 'ar' && /zaki/i.test(playerName)) {
        text =
          'هدف لذكي محمد! الديربي يشتعل الآن، ننتظر الرد الفوري!';
      } else if (this.lang === 'ar' && /ibrahim/i.test(playerName)) {
        text =
          'هدف لإبراهيم ربيع! المواجهة تشتعل والرد قادم لا محالة!';
      } else if (this.lang !== 'ar' && /zaki|ibrahim/i.test(playerName)) {
        text = `${playerName.toUpperCase()} SCORES! Huge derby moment — time for an instant response!`;
      }
    }

    this.lastCallMs = now;
    this.currentText = text;
    this.currentIsHighlight =
      isUrgent ||
      event === 'post' ||
      event === 'save' ||
      event === 'training_drill';
    this.clearAtMs = now + (isUrgent ? 4500 : 3000);

    if (
      this.voiceEnabled &&
      this.volume > 0.005 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        const synth = window.speechSynthesis;
        if (isUrgent) {
          synth.cancel();
        } else if (synth.speaking || synth.pending) {
          return;
        }
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = this.lang === 'ar' ? 'ar-SA' : 'en-US';
        utt.rate = this.lang === 'ar' ? 1.14 : 1.08;
        utt.pitch = isUrgent ? 1.15 : 1.04;
        utt.volume = this.volume;

        const voices = synth.getVoices();
        const prefix = this.lang === 'ar' ? 'ar' : 'en';
        const matchVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(prefix),
        );
        if (matchVoice) utt.voice = matchVoice;

        synth.speak(utt);
      } catch {
        // Speech synthesis is optional; visual ticker still runs
      }
    }
  }

  public getCurrent(): CommentaryLine | null {
    if (!this.enabled || !this.currentText) return null;
    if (performance.now() > this.clearAtMs) {
      this.currentText = '';
      return null;
    }
    return {
      text: this.currentText,
      isHighlight: this.currentIsHighlight,
    };
  }

  public reset() {
    this.currentText = '';
    this.clearAtMs = 0;
  }
}
