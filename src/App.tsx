import { useState, useRef, useEffect, useCallback } from 'react';
import { toPng } from 'html-to-image';

// ─── TYPES ───────────────────────────────────────────────────
type TicketTier = 'ga' | 'premium' | 'vip' | 'celebrity';
type Step = 'browse' | 'select' | 'checkout' | 'confirmed';

interface TicketInfo {
  tier: TicketTier;
  name: string;
  price: number;
  perks: string[];
  emoji: string;
  available: number;
}

interface AutofillProfile {
  name: string;
  email: string;
  icon: string;
  label: string;
}

const TICKETS: Record<TicketTier, TicketInfo> = {
  ga: {
    tier: 'ga',
    name: 'General Admission',
    price: 25,
    perks: ['Theater seating', 'Commemorative program booklet', 'Post-screening Q&A viewing (overflow room)'],
    emoji: '🎬',
    available: 312,
  },
  premium: {
    tier: 'premium',
    name: 'Premium Seating',
    price: 75,
    perks: ['Reserved center-orchestra seating', 'Exclusive My Time Now poster', 'Post-screening Q&A (main hall)', 'Complimentary pink champagne'],
    emoji: '💎',
    available: 148,
  },
  vip: {
    tier: 'vip',
    name: 'VIP Experience',
    price: 150,
    perks: ['Front-row reserved seating', 'Meet & Greet photo opportunity', 'Signed commemorative poster', 'Gift bag (Pink Friday merch)', 'Access to VIP after-party lounge', 'Complimentary bar & hors d\'oeuvres'],
    emoji: '👑',
    available: 42,
  },
  celebrity: {
    tier: 'celebrity',
    name: 'Industry / Celebrity Access',
    price: 0,
    perks: ['Pink carpet arrival (7:00 PM)', 'Dress code: Pink Friday Chic', 'Reserved front-section seating', 'Private green room access', 'After-party + exclusive DJ set', 'Press line & photo wall', 'Direct coordination with YM Entertainment'],
    emoji: '⭐',
    available: 20,
  },
};

const AUTOFILL_PROFILES: AutofillProfile[] = [
  { name: 'Onika Maraj', email: 'onika@pinkfriday.com', icon: '👑', label: 'Personal' },
  { name: 'Roman Zolanski', email: 'roman@momentfourlife.com', icon: '🎭', label: 'Alter Ego' },
  { name: 'Harajuku Barbie', email: 'barbie@ymcmb.com', icon: '🎀', label: 'Fan Club' },
];

const AUTOFILL_CARD = {
  number: '4242 4242 4242 4242',
  expiry: '03/15',
  cvv: '424',
  label: '•••• 4242',
};

const QUOTES = [
  {
    text: "I always do everything people want me to do — 911, I rush in, I do everything — but when I want niggas to do shit for me, it's a different fuckin' story. That's niggas' egos getting in the way, but when I have an ego, I'm a bitch, so I'll be that. Niggas walk around this fuckin' game with the biggest fuckin' ego. You can't tell niggas shit, but when I stand up for myself… When you're a girl, you have to be everything. You have to be dope at what you do, but you have to be super sweet, and you have to be sexy, and you have to be this and you have to be that and you have to be nice, and you have to — it's like, I can't be all of those things at once. I'm a human beeeeeeeeeeeeeing.",
    context: 'On demanding the same respect',
  },
  {
    text: "Don't get it twisted. It's not about money, it's not about the fame. It's about — I don't have to worry about if my little brother is gonna be able to get a new toy for Christmas. It's those little tiny things that really make up the bigger picture. So, my happiness doesn't come from money or fame. My happiness comes from seeing life without struggle.",
    context: 'On what makes her happy',
  },
  {
    text: "Why isn't there a female rapper turned mogul? I mean, mogul. Having an empire that lives on beyond your rap career. And so I don't know why women haven't done it — I just know I wanna be the first woman to do it. And I will be.",
    context: 'On the lack of female rapper success',
  },
];

// ─── BARCODE ────────────────────────────────────────────────
function Barcode() {
  const widths = useRef(
    Array.from({ length: 60 }, () => Math.random() > 0.5 ? 2 : 1)
  );
  return (
    <div className="barcode">
      {widths.current.map((w, i) => (
        <span key={i} style={{ width: `${w}px` }} />
      ))}
    </div>
  );
}

// ─── QR CODE PATTERN ────────────────────────────────────────
function QRCode() {
  const cells = useRef(
    Array.from({ length: 81 }, (_, i) => {
      const row = Math.floor(i / 9);
      const col = i % 9;
      if ((row < 3 && col < 3) || (row < 3 && col > 5) || (row > 5 && col < 3)) return true;
      return Math.random() > 0.45;
    })
  );
  return (
    <div className="qr-pattern">
      {cells.current.map((filled, i) => (
        <span key={i} style={{ opacity: filled ? 1 : 0 }} />
      ))}
    </div>
  );
}

// ─── TICKER ─────────────────────────────────────────────────
function Ticker() {
  const items = 'MY TIME NOW ★ MARCH 5, 2012 ★ YOUNG MONEY ENT. ★ MTV ★ DIRECTED BY MICHAEL JOHN WARREN ★ NICKI MINAJ ★ PREMIERE SCREENING ★ ZIEGFELD THEATRE, NYC ★ ';
  return (
    <div className="overflow-hidden bg-[#e91e63] text-[#fdfbf7] py-2 relative">
      <div className="animate-ticker whitespace-nowrap flex">
        <span className="font-bebas text-sm tracking-[0.3em] inline-block">{items}{items}{items}{items}</span>
      </div>
    </div>
  );
}

// ─── CONFETTI ───────────────────────────────────────────────
function spawnConfetti() {
  const colors = ['#e91e63', '#f48fb1', '#fce4ec', '#ff80ab', '#f50057', '#fdfbf7'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDelay = Math.random() * 2 + 's';
    el.style.animationDuration = (2 + Math.random() * 2) + 's';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    el.style.width = (6 + Math.random() * 10) + 'px';
    el.style.height = (6 + Math.random() * 10) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }
}

// ─── FINE PRINT NOTICE ──────────────────────────────────────
function FinePrint() {
  return (
    <div className="text-[9px] tracking-[0.1em] text-[#f48fb1]/35 mt-3 leading-relaxed">
      ✦ Simulated ticketing experience — nothing entered on this page is stored, sent, or collected.
    </div>
  );
}

// ─── AUTOFILL DROPDOWN ──────────────────────────────────────
function AutofillDropdown({
  type,
  onSelect,
  onClose,
}: {
  type: 'profile' | 'card';
  onSelect: (profile: AutofillProfile | null, card?: typeof AUTOFILL_CARD) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!(e.target as Element)?.closest('.autofill-dropdown, input')) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  if (type === 'card') {
    return (
      <div className="autofill-dropdown absolute top-full left-0 right-0 mt-1 z-50">
        <div className="bg-white border-2 border-[#f48fb1]/40 rounded-xl shadow-lg overflow-hidden">
          <div className="px-3 py-1.5 bg-[#fce4ec]/40 border-b border-[#f48fb1]/15">
            <span className="text-[9px] tracking-[0.15em] text-[#f48fb1] uppercase">Saved Payment</span>
          </div>
          <button
            className="autofill-option w-full px-3 py-2.5 flex items-center gap-3 text-left"
            onClick={() => { onSelect(null, AUTOFILL_CARD); onClose(); }}
          >
            <div className="w-8 h-5 rounded bg-gradient-to-r from-[#e91e63] to-[#f48fb1] flex items-center justify-center">
              <span className="text-white text-[7px] font-bold">VISA</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-[#e91e63]">Visa ending in 4242</div>
              <div className="text-[10px] text-[#f48fb1]">Exp {AUTOFILL_CARD.expiry}</div>
            </div>
            <span className="text-[10px] text-[#f48fb1]/50">💳</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="autofill-dropdown absolute top-full left-0 right-0 mt-1 z-50">
      <div className="bg-white border-2 border-[#f48fb1]/40 rounded-xl shadow-lg overflow-hidden">
        <div className="px-3 py-1.5 bg-[#fce4ec]/40 border-b border-[#f48fb1]/15">
          <span className="text-[9px] tracking-[0.15em] text-[#f48fb1] uppercase">Saved Profiles</span>
        </div>
        {AUTOFILL_PROFILES.map((profile, i) => (
          <button
            key={i}
            className="autofill-option w-full px-3 py-2.5 flex items-center gap-3 text-left border-b border-[#f48fb1]/8 last:border-0"
            onClick={() => { onSelect(profile); onClose(); }}
          >
            <span className="text-lg shrink-0">{profile.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-[#e91e63] truncate">{profile.name}</div>
              <div className="text-[10px] text-[#f48fb1] truncate">{profile.email}</div>
            </div>
            <span className="text-[9px] tracking-wider text-[#f48fb1]/40 uppercase shrink-0">{profile.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── SEAT ASSIGNMENT ────────────────────────────────────────
function generateSeat(tier: TicketTier): string {
  const sections: Record<TicketTier, string[]> = {
    celebrity: ['A'],
    vip: ['A', 'B'],
    premium: ['C', 'D', 'E'],
    ga: ['F', 'G', 'H', 'J', 'K'],
  };
  const sec = sections[tier];
  const section = sec[Math.floor(Math.random() * sec.length)];
  const row = tier === 'celebrity' ? 1 : tier === 'vip' ? Math.floor(Math.random() * 3) + 1 : tier === 'premium' ? Math.floor(Math.random() * 6) + 4 : Math.floor(Math.random() * 15) + 10;
  const seat = Math.floor(Math.random() * 20) + 1;
  return `SEC ${section} · ROW ${row} · SEAT ${seat}`;
}

// ─── MAIN APP ───────────────────────────────────────────────
export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [step, setStep] = useState<Step>('browse');
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [qty, setQty] = useState(1);
  const [showCelebrity, setShowCelebrity] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [secretError, setSecretError] = useState(false);
  const [secretAttempts, setSecretAttempts] = useState(0);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [activeQuote, setActiveQuote] = useState(0);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [downloadingTicket, setDownloadingTicket] = useState(false);
  const [hoveredTier, setHoveredTier] = useState<TicketTier | null>(null);
  const [confirmationCode] = useState(() => 'MTN-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [seatAssignment] = useState(() => generateSeat('ga'));

  const ticketRef = useRef<HTMLDivElement>(null);
  const celebSectionRef = useRef<HTMLDivElement>(null);

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 2200);
    return () => clearTimeout(timer);
  }, []);

  // Auto-rotate quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveQuote((prev) => (prev + 1) % QUOTES.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleSecretSubmit = () => {
    const code = secretCode.trim().toUpperCase();
    if (code === 'PINKFRIDAY' || code === 'YMCMB' || code === 'BARBZ' || code === 'ROMAN') {
      setShowCelebrity(true);
      setSecretError(false);
      spawnConfetti();
    } else {
      setSecretError(true);
      setSecretAttempts((p) => p + 1);
    }
  };

  const handleSelectTier = (tier: TicketTier) => {
    setSelectedTier(tier);
    setQty(1);
    setStep('select');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckout = () => {
    if (!buyerName.trim() || !buyerEmail.trim()) return;
    setStep('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirm = () => {
    setStep('confirmed');
    spawnConfetti();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartOver = () => {
    setStep('browse');
    setSelectedTier(null);
    setQty(1);
    setBuyerName('');
    setBuyerEmail('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadTicket = useCallback(async () => {
    if (!ticketRef.current) return;
    setDownloadingTicket(true);
    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#fdfbf7',
      });
      const link = document.createElement('a');
      link.download = `MyTimeNow-Ticket-${confirmationCode}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    }
    setDownloadingTicket(false);
  }, [confirmationCode]);

  const handleShareTicket = useCallback(async () => {
    if (!ticketRef.current) return;
    try {
      const dataUrl = await toPng(ticketRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#fdfbf7' });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `MyTimeNow-Ticket.png`, { type: 'image/png' });
      if (navigator.share) {
        await navigator.share({
          title: 'My Time Now — Premiere Ticket',
          text: 'I just got tickets to the My Time Now premiere! 🎀',
          files: [file],
        });
      } else {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        alert('Ticket image copied to clipboard!');
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const ticket = selectedTier ? TICKETS[selectedTier] : null;
  const total = ticket ? ticket.price * qty : 0;
  const fees = Math.round(total * 0.12 * 100) / 100;
  const grandTotal = total + fees;

  // ─── SPLASH SCREEN ───
  if (!splashDone) {
    return (
      <div className="splash-screen fixed inset-0 z-[99999] bg-[#e91e63] flex flex-col items-center justify-center">
        <div className="splash-logo w-20 h-20 rounded-full bg-[#fdfbf7] flex items-center justify-center mb-6">
          <span className="font-anton text-[#e91e63] text-3xl">N</span>
        </div>
        <div className="font-bebas text-[#fdfbf7] text-2xl tracking-[0.5em] mb-2">MY TIME NOW</div>
        <div className="text-[10px] tracking-[0.4em] text-[#fdfbf7]/50 uppercase mb-8">Loading your experience</div>
        <div className="flex gap-2">
          <div className="splash-dot w-2 h-2 rounded-full bg-[#fdfbf7]" />
          <div className="splash-dot w-2 h-2 rounded-full bg-[#fdfbf7]" />
          <div className="splash-dot w-2 h-2 rounded-full bg-[#fdfbf7]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfbf7] relative animate-fadeIn">
      {/* Noise overlay */}
      <div className="noise-overlay" />
      {/* Halftone background */}
      <div className="fixed inset-0 halftone-bg pointer-events-none" />

      {/* TOP TICKER */}
      <Ticker />

      {/* HEADER */}
      <header className="border-b-2 border-[#e91e63] relative">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleStartOver}>
            <div className="w-10 h-10 rounded-full bg-[#e91e63] flex items-center justify-center text-[#fdfbf7] font-anton text-lg">N</div>
            <div>
              <div className="font-bebas text-[#e91e63] text-xl tracking-wider leading-none">YOUNG MONEY ENT.</div>
              <div className="text-[10px] tracking-[0.4em] text-[#f48fb1] uppercase">× MTV Presents</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-xs tracking-[0.2em] uppercase text-[#e91e63]">
            <span className="opacity-60">March 5, 2012</span>
            <span className="w-1 h-1 rounded-full bg-[#e91e63]" />
            <span className="opacity-60">New York City</span>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="step-enter" key={step}>
        {step === 'browse' && (
          <BrowseView
            activeQuote={activeQuote}
            setActiveQuote={setActiveQuote}
            hoveredTier={hoveredTier}
            setHoveredTier={setHoveredTier}
            showCelebrity={showCelebrity}
            secretCode={secretCode}
            setSecretCode={setSecretCode}
            secretError={secretError}
            setSecretError={setSecretError}
            secretAttempts={secretAttempts}
            handleSecretSubmit={handleSecretSubmit}
            handleSelectTier={handleSelectTier}
            celebSectionRef={celebSectionRef}
          />
        )}

        {step === 'select' && ticket && (
          <SelectView
            ticket={ticket}
            qty={qty}
            setQty={setQty}
            buyerName={buyerName}
            setBuyerName={setBuyerName}
            buyerEmail={buyerEmail}
            setBuyerEmail={setBuyerEmail}
            total={total}
            fees={fees}
            grandTotal={grandTotal}
            onBack={() => setStep('browse')}
            onCheckout={handleCheckout}
          />
        )}

        {step === 'checkout' && ticket && (
          <CheckoutView
            ticket={ticket}
            qty={qty}
            buyerName={buyerName}
            grandTotal={grandTotal}
            fees={fees}
            onBack={() => setStep('select')}
            onConfirm={handleConfirm}
          />
        )}

        {step === 'confirmed' && ticket && (
          <ConfirmedView
            ticket={ticket}
            qty={qty}
            buyerName={buyerName}
            buyerEmail={buyerEmail}
            grandTotal={grandTotal}
            confirmationCode={confirmationCode}
            seatAssignment={seatAssignment}
            ticketRef={ticketRef}
            onDownload={handleDownloadTicket}
            downloading={downloadingTicket}
            showShareMenu={showShareMenu}
            setShowShareMenu={setShowShareMenu}
            onShare={handleShareTicket}
            onStartOver={handleStartOver}
          />
        )}
      </div>

      {/* BOTTOM TICKER */}
      <Ticker />

      {/* Footer */}
      <footer className="bg-[#e91e63] text-[#fdfbf7] py-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="font-bebas text-3xl tracking-wider mb-2">MY TIME NOW</div>
          <div className="text-xs tracking-[0.3em] opacity-70 mb-4">A DOCUMENTARY FILM</div>
          <div className="flex justify-center gap-6 text-xs tracking-wider opacity-60 flex-wrap">
            <span>© 2012 Young Money Entertainment</span>
            <span>×</span>
            <span>MTV</span>
            <span>×</span>
            <span>Dir. Michael John Warren</span>
          </div>
          <div className="mt-5 pt-4 border-t border-[#fdfbf7]/10 text-[10px] tracking-[0.12em] opacity-30 max-w-lg mx-auto leading-relaxed">
            This is a concept/simulation experience created for entertainment purposes. No real tickets are sold, no payments are processed, and no personal data is collected or stored. All information entered remains local to your device.
          </div>
        </div>
      </footer>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════
// BROWSE VIEW
// ═════════════════════════════════════════════════════════════
function BrowseView({
  activeQuote, setActiveQuote, hoveredTier, setHoveredTier,
  showCelebrity, secretCode, setSecretCode, secretError, setSecretError, secretAttempts,
  handleSecretSubmit, handleSelectTier, celebSectionRef,
}: any) {
  return (
    <main>
      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          {/* Left: Poster */}
          <div className="relative animate-fadeInUp">
            <div className="border-[3px] border-[#e91e63] rounded-2xl overflow-hidden relative group">
              <img
                src="https://i.postimg.cc/yxW86m3V/mtn-poster2.jpg"
                alt="My Time Now - Nicki Minaj Documentary Poster"
                className="w-full block transition-transform duration-700 group-hover:scale-105"
                style={{ filter: 'contrast(1.1)' }}
              />
              {/* Scanline effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none overflow-hidden">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#f48fb1] to-transparent opacity-40 absolute" style={{ animation: 'scanline 2s linear infinite' }} />
              </div>
            </div>
            {/* Film strip perforations */}
            <div className="absolute -left-3 top-0 bottom-0 flex flex-col justify-between py-4 opacity-30">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="w-3 h-3 border border-[#e91e63] rounded-sm" />
              ))}
            </div>
            <div className="absolute -right-3 top-0 bottom-0 flex flex-col justify-between py-4 opacity-30">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="w-3 h-3 border border-[#e91e63] rounded-sm" />
              ))}
            </div>
          </div>

          {/* Right: Event Info */}
          <div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div className="text-[10px] tracking-[0.5em] uppercase text-[#f48fb1] mb-4">
              YOUNG MONEY ENTERTAINMENT × MTV PRESENT
            </div>
            <h1 className="font-anton text-[#f48fb1] text-5xl md:text-7xl leading-[0.9] mb-2 uppercase">
              NICKI
            </h1>
            <h2 className="font-brush text-[#e91e63] text-4xl md:text-6xl mb-4 -mt-2">
              My Time Now
            </h2>
            <div className="text-[11px] tracking-[0.35em] uppercase text-[#e91e63] mb-8">
              THIS IS A DOCUMENTARY FILM
            </div>

            {/* Event Details Card */}
            <div className="border-2 border-[#e91e63] rounded-xl p-6 space-y-4 mb-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#e91e63] opacity-5 rounded-full -translate-y-8 translate-x-8" />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Date</div>
                  <div className="font-bebas text-[#e91e63] text-2xl">March 5, 2012</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Screening</div>
                  <div className="font-bebas text-[#e91e63] text-2xl">8:00 PM EST</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Director</div>
                  <div className="font-bebas text-[#e91e63] text-lg">Michael John Warren</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Venue</div>
                  <div className="font-bebas text-[#e91e63] text-lg">Ziegfeld Theatre, NYC</div>
                </div>
              </div>

              <div className="border-t border-dashed border-[#f48fb1] pt-3">
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Pink Carpet</div>
                <div className="font-bebas text-[#e91e63] text-lg">7:00 PM — Theme: <span className="text-[#f48fb1]">Pink Friday Chic</span></div>
              </div>
            </div>

            <button
              onClick={() => document.getElementById('tickets')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-[#e91e63] text-[#fdfbf7] px-10 py-4 rounded-full font-bebas text-xl tracking-[0.2em] hover:bg-[#c2185b] transition-all duration-300 animate-pulse-glow uppercase"
            >
              Get Your Tickets →
            </button>
          </div>
        </div>
      </section>

      {/* ─── QUOTES SECTION ─── */}
      <section className="bg-[#e91e63] text-[#fdfbf7] py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="halftone-bg w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #fdfbf7 1px, transparent 1px)' }} />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="text-[10px] tracking-[0.5em] uppercase opacity-50 mb-8">
            FROM THE DOCUMENTARY
          </div>

          <div className="min-h-[200px] flex items-center justify-center mb-8">
            <div key={activeQuote} className="animate-fadeInUp">
              <div className="text-5xl opacity-20 font-serif mb-4">"</div>
              <blockquote className="text-lg md:text-xl leading-relaxed font-light italic max-w-3xl mx-auto px-4">
                {QUOTES[activeQuote].text}
              </blockquote>
              <div className="mt-6 text-xs tracking-[0.3em] uppercase opacity-60">
                — {QUOTES[activeQuote].context}
              </div>
            </div>
          </div>

          {/* Quote indicators */}
          <div className="flex justify-center gap-3">
            {QUOTES.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveQuote(i)}
                className={`w-2.5 h-2.5 rounded-full border border-[#fdfbf7] transition-all duration-300 ${
                  i === activeQuote ? 'bg-[#fdfbf7] scale-125' : 'bg-transparent hover:bg-[#fdfbf7]/30'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── TICKET SELECTION ─── */}
      <section id="tickets" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-[10px] tracking-[0.5em] uppercase text-[#f48fb1] mb-3">
              SELECT YOUR EXPERIENCE
            </div>
            <h2 className="font-anton text-[#e91e63] text-4xl md:text-5xl uppercase">
              Premiere Tickets
            </h2>
            <div className="w-20 h-0.5 bg-[#e91e63] mx-auto mt-4" />
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {(['ga', 'premium', 'vip'] as TicketTier[]).map((tier) => {
              const t = TICKETS[tier];
              const isHovered = hoveredTier === tier;
              return (
                <div
                  key={tier}
                  onMouseEnter={() => setHoveredTier(tier)}
                  onMouseLeave={() => setHoveredTier(null)}
                  className={`ticket-card border-2 rounded-2xl p-6 cursor-pointer relative overflow-hidden ${
                    isHovered
                      ? 'border-[#e91e63] shadow-[0_0_30px_rgba(233,30,99,0.15)]'
                      : 'border-[#f48fb1]/40 hover:border-[#f48fb1]'
                  } ${tier === 'vip' ? 'md:scale-105' : ''}`}
                  onClick={() => handleSelectTier(tier)}
                >
                  {tier === 'vip' && (
                    <div className="absolute top-3 right-3 bg-[#e91e63] text-[#fdfbf7] text-[9px] tracking-[0.2em] uppercase px-3 py-1 rounded-full">
                      Recommended
                    </div>
                  )}
                  <div className="text-3xl mb-3">{t.emoji}</div>
                  <div className="font-bebas text-[#e91e63] text-2xl tracking-wider mb-1">{t.name}</div>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="font-anton text-[#e91e63] text-4xl">${t.price}</span>
                    <span className="text-xs text-[#f48fb1]">/ person</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {t.perks.map((perk, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[#e91e63]">
                        <span className="text-[#f48fb1] mt-0.5 shrink-0">✦</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-[10px] tracking-wider text-[#f48fb1] uppercase">
                    {t.available} tickets remaining
                  </div>
                  <div className={`mt-4 text-center py-2.5 rounded-lg font-bebas tracking-[0.15em] text-lg transition-all duration-300 ${
                    isHovered
                      ? 'bg-[#e91e63] text-[#fdfbf7]'
                      : 'border border-[#e91e63] text-[#e91e63]'
                  }`}>
                    Select Tickets
                  </div>
                </div>
              );
            })}
          </div>

          {/* ─── CELEBRITY SECRET SECTION ─── */}
          <div ref={celebSectionRef} className="mt-16 mb-4">
            <div className="border border-dashed border-[#f48fb1]/50 rounded-2xl p-8 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#fce4ec]/30 to-transparent pointer-events-none" />
              
              {!showCelebrity ? (
                <div className="relative">
                  <div className="text-4xl mb-4 opacity-70">🔒</div>
                  <div className="font-bebas text-[#e91e63] text-xl tracking-wider mb-2">
                    Industry & Celebrity Access
                  </div>
                  <p className="text-sm text-[#f48fb1] max-w-md mx-auto mb-6">
                    This section is reserved for invited industry professionals, artists, and celebrities attending the premiere and pink carpet. Enter your access code below.
                  </p>
                  <div className="flex items-center gap-3 max-w-sm mx-auto">
                    <input
                      type="password"
                      value={secretCode}
                      onChange={(e) => { setSecretCode(e.target.value); setSecretError(false); }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSecretSubmit()}
                      placeholder="Enter access code..."
                      className="flex-1 text-center tracking-[0.3em] uppercase text-sm"
                    />
                    <button
                      onClick={handleSecretSubmit}
                      className="bg-[#e91e63] text-[#fdfbf7] px-6 py-2.5 rounded-lg text-sm font-bebas tracking-wider hover:bg-[#c2185b] transition-colors"
                    >
                      Verify
                    </button>
                  </div>
                  {secretError && (
                    <div className="mt-3 text-xs text-[#e91e63] animate-fadeInUp">
                      {secretAttempts >= 3
                        ? 'Hint: Think about Nicki\'s brand… 💖'
                        : 'Invalid access code. Please try again.'}
                    </div>
                  )}
                  <div className="mt-4 text-[10px] text-[#f48fb1]/60 tracking-wider">
                    Contact YM Entertainment PR for your access code
                  </div>
                </div>
              ) : (
                <div className="relative animate-fadeInUp">
                  <div className="text-4xl mb-4">⭐</div>
                  <div className="inline-block bg-[#e91e63] text-[#fdfbf7] text-[9px] tracking-[0.3em] uppercase px-4 py-1 rounded-full mb-4">
                    Access Granted
                  </div>
                  <div className="font-bebas text-[#e91e63] text-2xl tracking-wider mb-1">
                    Industry / Celebrity Access
                  </div>
                  <div className="font-brush text-[#e91e63] text-xl mb-3">Complimentary Admission</div>

                  <div className="max-w-lg mx-auto text-left mb-6 border border-[#f48fb1]/30 rounded-xl p-5 bg-[#fce4ec]/10">
                    <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-3">Your Access Includes</div>
                    <ul className="space-y-2">
                      {TICKETS.celebrity.perks.map((perk, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[#e91e63]">
                          <span className="text-[#f48fb1] mt-0.5 shrink-0">★</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#e91e63]/5 border border-[#e91e63]/20 rounded-lg p-4 max-w-md mx-auto mb-6">
                    <div className="text-[10px] tracking-[0.3em] text-[#e91e63] uppercase mb-1">Pink Carpet Dress Code</div>
                    <div className="font-bebas text-[#e91e63] text-xl tracking-wider">Pink Friday Chic</div>
                    <div className="text-xs text-[#f48fb1] mt-1">Arrival begins at 7:00 PM sharp. Photo wall & press line available.</div>
                  </div>

                  <button
                    onClick={() => handleSelectTier('celebrity')}
                    className="bg-[#e91e63] text-[#fdfbf7] px-10 py-3 rounded-full font-bebas text-lg tracking-[0.2em] hover:bg-[#c2185b] transition-all duration-300 animate-pulse-glow"
                  >
                    RSVP — Claim Your Spot
                  </button>

                  <div className="mt-4 text-[10px] text-[#f48fb1]/60 tracking-wider">
                    {TICKETS.celebrity.available} spots remaining on the list
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT SECTION ─── */}
      <section className="py-16 px-4 border-t-2 border-[#e91e63]/10">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
          <div>
            <div className="text-[10px] tracking-[0.5em] uppercase text-[#f48fb1] mb-3">About the Film</div>
            <h3 className="font-bebas text-[#e91e63] text-2xl tracking-wider mb-4">My Time Now</h3>
            <p className="text-sm text-[#e91e63]/80 leading-relaxed mb-4">
              Follow Nicki Minaj through the whirlwind year that transformed her from Queens rapper to global superstar. Directed by Michael John Warren, <em>My Time Now</em> captures the raw, unfiltered journey behind the wigs, the alter-egos, and the music — revealing the fierce determination of a woman who refused to be anything less than iconic.
            </p>
            <p className="text-sm text-[#e91e63]/80 leading-relaxed">
              From late-night studio sessions to sold-out arenas, from tearful phone calls home to triumphant Grammy nominations — this is the story of what it takes when you decide it's your time.
            </p>
          </div>
          <div>
            <div className="text-[10px] tracking-[0.5em] uppercase text-[#f48fb1] mb-3">Credits</div>
            <div className="space-y-3">
              {[
                ['Featuring', 'Nicki Minaj'],
                ['Director', 'Michael John Warren'],
                ['Produced By', 'Young Money Entertainment'],
                ['Network', 'MTV'],
                ['Runtime', '60 minutes'],
                ['Year', '2012'],
                ['Genre', 'Documentary / Music'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline gap-4 border-b border-[#f48fb1]/20 pb-2">
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase w-24 shrink-0">{label}</div>
                  <div className="text-sm text-[#e91e63] font-medium">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}


// ═════════════════════════════════════════════════════════════
// SELECT VIEW
// ═════════════════════════════════════════════════════════════
function SelectView({ ticket, qty, setQty, buyerName, setBuyerName, buyerEmail, setBuyerEmail, total, fees, grandTotal, onBack, onCheckout }: any) {
  const isCelebrity = ticket.tier === 'celebrity';
  const [showAutofill, setShowAutofill] = useState(false);
  const [filledFields, setFilledFields] = useState<string[]>([]);

  const handleAutofillSelect = (profile: AutofillProfile) => {
    setBuyerName(profile.name);
    setBuyerEmail(profile.email);
    setShowAutofill(false);
    setFilledFields(['name', 'email']);
    setTimeout(() => setFilledFields([]), 1200);
  };

  return (
    <main className="py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button onClick={onBack} className="text-[#f48fb1] hover:text-[#e91e63] text-sm tracking-wider uppercase mb-8 flex items-center gap-2 transition-colors">
          ← Back to All Tickets
        </button>

        {/* Step Indicators */}
        <StepIndicator current={1} />

        <div className="border-2 border-[#e91e63] rounded-2xl overflow-hidden">
          {/* Ticket Header */}
          <div className="bg-[#e91e63] text-[#fdfbf7] p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="text-[10px] tracking-[0.5em] uppercase opacity-60">
                  {isCelebrity ? 'Industry / Celebrity' : 'Premiere Screening'} Ticket
                </div>
                <div className="font-bebas text-3xl tracking-wider">{ticket.name}</div>
              </div>
              <div className="text-right">
                <div className="font-anton text-3xl">{isCelebrity ? 'COMP' : `$${ticket.price}`}</div>
                <div className="text-[10px] tracking-wider opacity-60">{isCelebrity ? 'Complimentary' : 'per ticket'}</div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* Event info row */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Date</div>
                <div className="font-bebas text-[#e91e63] text-lg">Mar 5, 2012</div>
              </div>
              <div>
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">{isCelebrity ? 'Carpet' : 'Doors'}</div>
                <div className="font-bebas text-[#e91e63] text-lg">{isCelebrity ? '7:00 PM' : '7:30 PM'}</div>
              </div>
              <div>
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Screening</div>
                <div className="font-bebas text-[#e91e63] text-lg">8:00 PM</div>
              </div>
            </div>

            {/* Perks */}
            <div>
              <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-3">What's Included</div>
              <ul className="space-y-2">
                {ticket.perks.map((perk: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#e91e63]">
                    <span className="text-[#f48fb1] mt-0.5 shrink-0">{isCelebrity ? '★' : '✦'}</span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity */}
            {!isCelebrity && (
              <div>
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-3">Quantity</div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-10 h-10 rounded-full border-2 border-[#e91e63] text-[#e91e63] font-bold text-lg hover:bg-[#e91e63] hover:text-[#fdfbf7] transition-colors"
                  >−</button>
                  <span className="font-bebas text-[#e91e63] text-3xl w-12 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(8, qty + 1))}
                    className="w-10 h-10 rounded-full border-2 border-[#e91e63] text-[#e91e63] font-bold text-lg hover:bg-[#e91e63] hover:text-[#fdfbf7] transition-colors"
                  >+</button>
                  <span className="text-xs text-[#f48fb1]">(max 8 per order)</span>
                </div>
              </div>
            )}

            {/* Buyer Info */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase">
                  {isCelebrity ? 'Guest Information' : 'Ticket Holder Information'}
                </div>
                {/* Autofill button */}
                <button
                  onClick={() => setShowAutofill(!showAutofill)}
                  className="flex items-center gap-1.5 text-[10px] tracking-wider text-[#e91e63] hover:text-[#c2185b] transition-colors bg-[#fce4ec]/50 hover:bg-[#fce4ec] px-3 py-1.5 rounded-full"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="uppercase font-medium">Autofill</span>
                </button>
              </div>

              <div className="relative">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="text-[10px] tracking-wider text-[#f48fb1] uppercase block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      onFocus={() => !buyerName && setShowAutofill(true)}
                      placeholder="Enter your name"
                      className={`w-full ${filledFields.includes('name') ? 'animate-fieldHighlight' : ''}`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] tracking-wider text-[#f48fb1] uppercase block mb-1">Email</label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="your@email.com"
                      className={`w-full ${filledFields.includes('email') ? 'animate-fieldHighlight' : ''}`}
                    />
                  </div>
                </div>

                {/* Autofill Dropdown */}
                {showAutofill && (
                  <div className="absolute top-0 left-0 right-0 md:right-auto md:w-[calc(50%-8px)] z-50" style={{ top: '100%' }}>
                    <AutofillDropdown
                      type="profile"
                      onSelect={(profile) => profile && handleAutofillSelect(profile)}
                      onClose={() => setShowAutofill(false)}
                    />
                  </div>
                )}
              </div>

              <FinePrint />
            </div>

            {/* Price Breakdown */}
            <div className="border-t-2 border-dashed border-[#f48fb1]/30 pt-6">
              <div className="space-y-2 mb-4">
                {!isCelebrity && (
                  <>
                    <div className="flex justify-between text-sm text-[#e91e63]">
                      <span>{ticket.name} × {qty}</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-[#f48fb1]">
                      <span>Service fees</span>
                      <span>${fees.toFixed(2)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between font-bebas text-[#e91e63] text-2xl pt-2 border-t border-[#f48fb1]/20">
                  <span>Total</span>
                  <span>{isCelebrity ? 'Complimentary' : `$${grandTotal.toFixed(2)}`}</span>
                </div>
              </div>

              <button
                onClick={onCheckout}
                disabled={!buyerName.trim() || !buyerEmail.trim()}
                className="w-full bg-[#e91e63] text-[#fdfbf7] py-4 rounded-xl font-bebas text-xl tracking-[0.2em] hover:bg-[#c2185b] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed animate-pulse-glow uppercase"
              >
                {isCelebrity ? 'Confirm RSVP' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}


// ═════════════════════════════════════════════════════════════
// CHECKOUT VIEW
// ═════════════════════════════════════════════════════════════
function CheckoutView({ ticket, qty, buyerName, grandTotal, fees, onBack, onConfirm }: any) {
  const [cardNum, setCardNum] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showCardAutofill, setShowCardAutofill] = useState(false);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const isCelebrity = ticket.tier === 'celebrity';

  const handlePay = () => {
    if (!isCelebrity && (!cardNum || !expiry || !cvv)) return;
    setProcessing(true);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(onConfirm, 500);
      }
      setProgress(p);
    }, 300);
  };

  const formatCard = (val: string) => {
    const nums = val.replace(/\D/g, '').slice(0, 16);
    return nums.replace(/(\d{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val: string) => {
    const nums = val.replace(/\D/g, '').slice(0, 4);
    if (nums.length > 2) return nums.slice(0, 2) + '/' + nums.slice(2);
    return nums;
  };

  const handleCardAutofill = () => {
    setCardNum(AUTOFILL_CARD.number);
    setExpiry(AUTOFILL_CARD.expiry);
    setCvv(AUTOFILL_CARD.cvv);
    setShowCardAutofill(false);
    setFilledFields(['card', 'expiry', 'cvv']);
    setTimeout(() => setFilledFields([]), 1200);
  };

  return (
    <main className="py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={onBack} className="text-[#f48fb1] hover:text-[#e91e63] text-sm tracking-wider uppercase mb-8 flex items-center gap-2 transition-colors">
          ← Back
        </button>

        {/* Step Indicators */}
        <StepIndicator current={2} />

        <div className="border-2 border-[#e91e63] rounded-2xl overflow-hidden">
          <div className="bg-[#e91e63] text-[#fdfbf7] p-5">
            <div className="font-bebas text-xl tracking-wider">
              {isCelebrity ? 'Confirm Your RSVP' : 'Secure Payment'}
            </div>
            <div className="text-xs opacity-60 tracking-wider mt-1">
              {isCelebrity ? `Welcome, ${buyerName}` : `Order total: $${grandTotal.toFixed(2)}`}
            </div>
          </div>

          <div className="p-6">
            {!isCelebrity && (
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase">Payment Details</div>
                  <button
                    onClick={() => setShowCardAutofill(!showCardAutofill)}
                    className="flex items-center gap-1.5 text-[10px] tracking-wider text-[#e91e63] hover:text-[#c2185b] transition-colors bg-[#fce4ec]/50 hover:bg-[#fce4ec] px-3 py-1.5 rounded-full"
                  >
                    <span>💳</span>
                    <span className="uppercase font-medium">Autofill</span>
                  </button>
                </div>

                <div className="relative">
                  <label className="text-[10px] tracking-wider text-[#f48fb1] uppercase block mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNum}
                    onChange={(e) => setCardNum(formatCard(e.target.value))}
                    onFocus={() => !cardNum && setShowCardAutofill(true)}
                    placeholder="1234 5678 9012 3456"
                    className={`w-full font-mono ${filledFields.includes('card') ? 'animate-fieldHighlight' : ''}`}
                  />
                  {showCardAutofill && (
                    <AutofillDropdown
                      type="card"
                      onSelect={(_p, _c) => handleCardAutofill()}
                      onClose={() => setShowCardAutofill(false)}
                    />
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] tracking-wider text-[#f48fb1] uppercase block mb-1">Expiry</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                      className={`w-full font-mono ${filledFields.includes('expiry') ? 'animate-fieldHighlight' : ''}`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] tracking-wider text-[#f48fb1] uppercase block mb-1">CVV</label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      className={`w-full font-mono ${filledFields.includes('cvv') ? 'animate-fieldHighlight' : ''}`}
                    />
                  </div>
                </div>

                <FinePrint />
              </div>
            )}

            {/* Welcome note for celebrity */}
            {isCelebrity && (
              <div className="mb-8">
                <div className="bg-[#fce4ec]/30 border border-[#f48fb1]/20 rounded-xl p-5 text-center">
                  <div className="text-3xl mb-3">🌟</div>
                  <div className="font-bebas text-[#e91e63] text-xl tracking-wider mb-2">Welcome, {buyerName}</div>
                  <p className="text-sm text-[#e91e63]/70 leading-relaxed">
                    Your complimentary RSVP is almost confirmed. Please review the details below and finalize your reservation for the premiere and pink carpet event.
                  </p>
                </div>
              </div>
            )}

            {/* Order Summary */}
            <div className="bg-[#fce4ec]/30 rounded-xl p-4 mb-6">
              <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-2">Order Summary</div>
              <div className="flex justify-between text-sm text-[#e91e63] mb-1">
                <span>{ticket.name}{!isCelebrity ? ` × ${qty}` : ''}</span>
                <span>{isCelebrity ? 'COMP' : `$${(ticket.price * qty).toFixed(2)}`}</span>
              </div>
              {!isCelebrity && (
                <div className="flex justify-between text-sm text-[#f48fb1] mb-1">
                  <span>Fees</span>
                  <span>${fees.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bebas text-[#e91e63] text-xl mt-2 pt-2 border-t border-[#f48fb1]/20">
                <span>Total</span>
                <span>{isCelebrity ? 'Complimentary' : `$${grandTotal.toFixed(2)}`}</span>
              </div>
            </div>

            {processing ? (
              <div className="text-center py-6">
                <div className="w-full h-3 bg-[#fce4ec] rounded-full overflow-hidden mb-4">
                  <div
                    className="h-full bg-gradient-to-r from-[#e91e63] to-[#f48fb1] rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="font-bebas text-[#e91e63] text-lg tracking-wider">
                  {progress < 30 ? 'Processing...' : progress < 60 ? 'Securing your tickets...' : progress < 90 ? 'Almost there...' : 'Confirmed! 🎀'}
                </div>
                <div className="text-[10px] text-[#f48fb1]/50 tracking-wider mt-2">
                  {progress < 90 ? 'Please do not close this page' : ''}
                </div>
              </div>
            ) : (
              <button
                onClick={handlePay}
                disabled={!isCelebrity && (!cardNum || !expiry || !cvv)}
                className="w-full bg-[#e91e63] text-[#fdfbf7] py-4 rounded-xl font-bebas text-xl tracking-[0.2em] hover:bg-[#c2185b] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed uppercase"
              >
                {isCelebrity ? 'Confirm RSVP ★' : `Pay $${grandTotal.toFixed(2)}`}
              </button>
            )}

            <div className="text-center mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#f48fb1]/50 tracking-wider">
              <span>🔒</span>
              <span>Secured by Young Money Ticketing™</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}


// ═════════════════════════════════════════════════════════════
// STEP INDICATOR
// ═════════════════════════════════════════════════════════════
function StepIndicator({ current }: { current: number }) {
  const steps = ['Select', 'Details', 'Payment', 'Confirm'];
  return (
    <div className="flex items-center justify-center gap-1 mb-10">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              i < current ? 'bg-[#e91e63] text-[#fdfbf7]' :
              i === current ? 'bg-[#e91e63] text-[#fdfbf7] ring-4 ring-[#fce4ec]' :
              'border-2 border-[#f48fb1]/40 text-[#f48fb1]/40'
            }`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span className={`text-[9px] tracking-wider uppercase ${
              i <= current ? 'text-[#e91e63]' : 'text-[#f48fb1]/40'
            }`}>{s}</span>
          </div>
          {i < 3 && (
            <div className={`w-8 h-px mb-4 transition-colors ${
              i < current ? 'bg-[#e91e63]' : 'bg-[#f48fb1]/20'
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}


// ═════════════════════════════════════════════════════════════
// CONFIRMED VIEW
// ═════════════════════════════════════════════════════════════
function ConfirmedView({ ticket, qty, buyerName, buyerEmail, grandTotal, confirmationCode, seatAssignment, ticketRef, onDownload, downloading, showShareMenu, setShowShareMenu, onShare, onStartOver }: any) {
  const isCelebrity = ticket.tier === 'celebrity';
  const [showSeat, setShowSeat] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSeat(true), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-12 animate-fadeInUp">
          <div className="text-6xl mb-4">🎀</div>
          <h2 className="font-anton text-[#e91e63] text-4xl md:text-5xl uppercase mb-2">
            {isCelebrity ? "You're On the List" : "You're In!"}
          </h2>
          <p className="text-[#f48fb1] text-sm tracking-wider mb-6">
            {isCelebrity
              ? 'Your RSVP has been confirmed. See you on the pink carpet.'
              : 'Your tickets have been secured. See you at the premiere.'}
          </p>

          {/* Seat assignment reveal */}
          {showSeat && (
            <div className="animate-seatReveal inline-block bg-[#e91e63] text-[#fdfbf7] px-6 py-2.5 rounded-full">
              <div className="text-[9px] tracking-[0.3em] uppercase opacity-60 mb-0.5">Your Assigned Seat</div>
              <div className="font-bebas text-lg tracking-[0.2em]">{seatAssignment}</div>
            </div>
          )}
        </div>

        {/* ─── THE DOWNLOADABLE TICKET ─── */}
        <div ref={ticketRef} className="mb-8">
          <div className="bg-[#fdfbf7] border-2 border-[#e91e63] rounded-2xl overflow-hidden relative" style={{ fontFamily: "'Inter', sans-serif" }}>
            {/* Ticket Top */}
            <div className="bg-[#e91e63] text-[#fdfbf7] p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-[#fdfbf7] opacity-5 -translate-y-12 translate-x-12" />
              <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-[#fdfbf7] opacity-3 translate-y-8 -translate-x-8" />
              <div className="flex items-start justify-between relative">
                <div>
                  <div className="text-[9px] tracking-[0.4em] uppercase opacity-50">Young Money Ent. × MTV</div>
                  <div style={{ fontFamily: "'Anton', sans-serif" }} className="text-4xl uppercase tracking-wide leading-none mt-1">NICKI</div>
                  <div style={{ fontFamily: "'Dancing Script', cursive" }} className="text-2xl -mt-1">My Time Now</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] tracking-[0.3em] uppercase opacity-50">Premiere</div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif" }} className="text-3xl tracking-wider leading-none mt-1">MAR 5</div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif" }} className="text-lg tracking-wider opacity-70">2012</div>
                </div>
              </div>
            </div>

            {/* Tear line */}
            <div className="h-4 ticket-tear relative">
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#f48fb1]/30" />
            </div>

            {/* Ticket Body */}
            <div className="px-6 pb-6 pt-2">
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">Admit</div>
                  <div className="text-sm font-semibold text-[#e91e63] truncate">{buyerName}</div>
                </div>
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">Type</div>
                  <div className="text-sm font-semibold text-[#e91e63]">{ticket.name}</div>
                </div>
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">{isCelebrity ? 'Carpet' : 'Doors'}</div>
                  <div className="text-sm font-semibold text-[#e91e63]">{isCelebrity ? '7:00 PM' : '7:30 PM'}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-5">
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">Screening</div>
                  <div className="text-sm font-semibold text-[#e91e63]">8:00 PM</div>
                </div>
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">Venue</div>
                  <div className="text-sm font-semibold text-[#e91e63]">Ziegfeld Theatre</div>
                </div>
                <div>
                  <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">Qty</div>
                  <div className="text-sm font-semibold text-[#e91e63]">{isCelebrity ? '1' : qty}</div>
                </div>
              </div>

              {/* Seat + Dress Code */}
              <div className="flex flex-wrap gap-3 mb-5">
                <div className="bg-[#fce4ec]/40 border border-[#f48fb1]/30 rounded-lg px-3 py-2 text-center flex-1 min-w-[120px]">
                  <div className="text-[8px] tracking-[0.2em] text-[#f48fb1] uppercase">Seat Assignment</div>
                  <div className="text-[11px] font-bold text-[#e91e63] tracking-wider font-mono">{seatAssignment}</div>
                </div>
                {isCelebrity && (
                  <div className="bg-[#fce4ec]/40 border border-[#f48fb1]/30 rounded-lg px-3 py-2 text-center flex-1 min-w-[120px]">
                    <div className="text-[8px] tracking-[0.2em] text-[#f48fb1] uppercase">Dress Code</div>
                    <div className="text-[11px] font-bold text-[#e91e63]">Pink Friday Chic</div>
                  </div>
                )}
              </div>

              {/* Barcode + QR area */}
              <div className="flex items-end justify-between pt-4 border-t border-[#f48fb1]/20">
                <div>
                  <Barcode />
                  <div className="text-[9px] tracking-[0.15em] text-[#f48fb1] mt-1 font-mono">{confirmationCode}</div>
                </div>
                <div className="flex items-end gap-4">
                  <QRCode />
                  <div className="text-right">
                    <div className="text-[9px] tracking-[0.3em] text-[#f48fb1] uppercase">
                      {isCelebrity ? 'COMP' : `$${grandTotal.toFixed(2)}`}
                    </div>
                    <div className="text-[8px] text-[#f48fb1]/50 mt-0.5">Dir. Michael John Warren</div>
                  </div>
                </div>
              </div>
            </div>

            {/* CONFIRMED / VIP stamp */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-stampIn">
              <div className="border-4 border-[#e91e63]/20 rounded-lg px-8 py-3 -rotate-[15deg]">
                <div style={{ fontFamily: "'Anton', sans-serif" }} className="text-[#e91e63]/20 text-4xl tracking-[0.2em] uppercase">
                  {isCelebrity ? 'VIP' : 'CONFIRMED'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <button
            onClick={onDownload}
            disabled={downloading}
            className="bg-[#e91e63] text-[#fdfbf7] px-8 py-3 rounded-full font-bebas tracking-[0.15em] text-lg hover:bg-[#c2185b] transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {downloading ? (
              <>
                <svg className="w-4 h-4" style={{ animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="M12 2v4m0 12v4m-7.07-3.93l2.83-2.83m8.48-8.48l2.83-2.83M2 12h4m12 0h4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83" strokeLinecap="round" />
                </svg>
                <span>Generating...</span>
              </>
            ) : (
              <>⬇ Download Ticket</>
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="border-2 border-[#e91e63] text-[#e91e63] px-8 py-3 rounded-full font-bebas tracking-[0.15em] text-lg hover:bg-[#e91e63] hover:text-[#fdfbf7] transition-all flex items-center gap-2"
            >
              🔗 Share Ticket
            </button>
            {showShareMenu && (
              <div className="absolute top-full mt-2 right-0 bg-[#fdfbf7] border-2 border-[#e91e63] rounded-xl p-2 shadow-xl z-50 min-w-[200px] animate-slideDown">
                <button
                  onClick={() => { onShare(); setShowShareMenu(false); }}
                  className="w-full text-left px-3 py-2.5 text-sm text-[#e91e63] hover:bg-[#fce4ec] rounded-lg transition-colors flex items-center gap-2.5"
                >
                  📱 Share via Device
                </button>
                <button
                  onClick={() => {
                    const text = `I just got tickets to the My Time Now premiere! 🎀🎬 March 5, 2012 at the Ziegfeld Theatre. #MyTimeNow #NickiMinaj`;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                    setShowShareMenu(false);
                  }}
                  className="w-full text-left px-3 py-2.5 text-sm text-[#e91e63] hover:bg-[#fce4ec] rounded-lg transition-colors flex items-center gap-2.5"
                >
                  🐦 Share on Twitter
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`I just got tickets to Nicki Minaj's My Time Now premiere! 🎀 March 5, 2012 at the Ziegfeld Theatre, NYC. Confirmation: ${confirmationCode}`);
                    setShowShareMenu(false);
                    alert('Copied to clipboard!');
                  }}
                  className="w-full text-left px-3 py-2.5 text-sm text-[#e91e63] hover:bg-[#fce4ec] rounded-lg transition-colors flex items-center gap-2.5"
                >
                  📋 Copy Details
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Confirmation Details */}
        <div className="border border-[#f48fb1]/30 rounded-xl p-6 text-center mb-8">
          <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-2">Confirmation Email</div>
          <p className="text-sm text-[#e91e63]/70 mb-4">
            A confirmation has been sent to <strong className="text-[#e91e63]">{buyerEmail}</strong>
          </p>
          <div className="text-[10px] tracking-[0.3em] text-[#f48fb1] uppercase mb-1">Confirmation Code</div>
          <div className="font-mono text-[#e91e63] text-2xl font-bold tracking-wider">{confirmationCode}</div>
          <div className="mt-4 text-[10px] text-[#f48fb1]/50 tracking-wider max-w-md mx-auto leading-relaxed">
            Please arrive at least 30 minutes before showtime. Present this ticket (digital or printed) at the door.
            {isCelebrity && ' Your publicist has been notified of your RSVP.'}
          </div>
        </div>

        {/* Start Over */}
        <div className="text-center">
          <button
            onClick={onStartOver}
            className="text-[#f48fb1] hover:text-[#e91e63] text-sm tracking-[0.15em] uppercase transition-colors underline underline-offset-4 decoration-[#f48fb1]/30 hover:decoration-[#e91e63]"
          >
            ← Get More Tickets
          </button>
        </div>
      </div>
    </main>
  );
}
