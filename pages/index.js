import { useState, useEffect } from 'react';
import Head from 'next/head';

// ── Countdown hook ──────────────────────────────────────────────────────────
function useCountdown(endDate) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    if (!endDate) return;
    const tick = () => {
      const diff = new Date(endDate) - new Date();
      if (diff <= 0) return setTime({ d: 0, h: 0, m: 0, s: 0 });
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTime({ d, h, m, s });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  return time;
}

// ── Countdown display ────────────────────────────────────────────────────────
function Countdown({ endDate, label = 'FREE FOR' }) {
  const t = useCountdown(endDate);
  if (!t) return null;
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div style={styles.countdownWrap}>
      <span style={styles.countdownLabel}>{label}</span>
      <div style={styles.countdownBlocks}>
        {[['DAYS', t.d], ['HRS', t.h], ['MIN', t.m], ['SEC', t.s]].map(([u, v]) => (
          <div key={u} style={styles.countdownBlock}>
            <span style={styles.countdownNum}>{pad(v)}</span>
            <span style={styles.countdownUnit}>{u}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Game card ────────────────────────────────────────────────────────────────
function GameCard({ game, variant = 'current' }) {
  const isCurrent = variant === 'current';
  const accentColor = isCurrent ? '#00d4ff' : '#ff6b35';
  const glowColor = isCurrent ? 'rgba(0,212,255,0.18)' : 'rgba(255,107,53,0.14)';

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <a
      href={game.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ ...styles.card, '--accent-color': accentColor, '--glow-color': glowColor }}
      className="game-card"
    >
      {/* Tag */}
      <div style={{ ...styles.cardTag, background: accentColor, color: '#000' }}>
        {isCurrent ? '🎮 FREE NOW' : '⏳ COMING UP'}
      </div>

      {/* Image */}
      <div style={styles.imgWrap}>
        {game.thumbnail ? (
          <img
            src={game.thumbnail}
            alt={game.title}
            style={styles.img}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div style={{ ...styles.imgPlaceholder, borderColor: accentColor }}>
            <span style={{ fontSize: 48 }}>🎮</span>
          </div>
        )}
        <div style={{ ...styles.imgOverlay, background: `linear-gradient(to top, #080a0e 0%, transparent 60%)` }} />
      </div>

      {/* Body */}
      <div style={styles.cardBody}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <h2 style={styles.cardTitle}>{game.title}</h2>
          {game.originalPrice && game.originalPrice !== 'Free' && (
            <span style={{ ...styles.originalPrice, color: accentColor }}>
              {game.originalPrice}
            </span>
          )}
        </div>

        <p style={styles.publisher}>{game.publisher}</p>

        {game.description && (
          <p style={styles.description} title={game.description}>
            {game.description.slice(0, 120)}{game.description.length > 120 ? '…' : ''}
          </p>
        )}

        {isCurrent ? (
          <Countdown endDate={game.endDate} label="FREE FOR" />
        ) : (
          <p style={{ ...styles.dateRange, color: accentColor }}>
            Starts {formatDate(game.startDate)}
          </p>
        )}

        <div style={{ ...styles.claimBtn, background: isCurrent ? accentColor : 'transparent', color: isCurrent ? '#000' : accentColor, border: `1.5px solid ${accentColor}` }}>
          {isCurrent ? 'CLAIM FREE GAME →' : 'VIEW GAME →'}
        </div>
      </div>
    </a>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchGames = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/free-games');
      if (!res.ok) throw new Error('Failed to load');
      const json = await res.json();
      setData(json);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGames(); }, []);

  const allGames = [
    ...(data?.current || []),
    ...(data?.upcoming || []),
  ];

  return (
    <>
      <Head>
        <title>Epic Free Games</title>
        <meta name="description" content="This week's free games on the Epic Games Store" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={styles.page}>
        {/* Noise overlay */}
        <div style={styles.noise} />

        {/* Grid lines bg */}
        <div style={styles.gridBg} />

        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerInner}>
            <div>
              <div style={styles.eyebrow}>EPIC GAMES STORE</div>
              <h1 style={styles.headline}>FREE<br />THIS WEEK</h1>
            </div>
            <div style={styles.headerRight}>
              {lastUpdated && (
                <p style={styles.lastUpdated}>
                  Updated {lastUpdated.toLocaleTimeString()}
                </p>
              )}
              <button onClick={fetchGames} style={styles.refreshBtn} disabled={loading}>
                {loading ? '⟳ Loading…' : '⟳ Refresh'}
              </button>
            </div>
          </div>
          <div style={styles.accentLine} />
        </header>

        {/* Main content */}
        <main style={styles.main}>
          {loading && (
            <div style={styles.statusWrap}>
              <div style={styles.spinner} />
              <p style={styles.statusText}>Fetching from Epic Games Store…</p>
            </div>
          )}

          {error && !loading && (
            <div style={styles.errorBox}>
              <p style={{ color: '#ff4d4d', marginBottom: 12 }}>⚠ {error}</p>
              <button onClick={fetchGames} style={styles.retryBtn}>Try again</button>
            </div>
          )}

          {!loading && !error && allGames.length === 0 && (
            <div style={styles.statusWrap}>
              <p style={styles.statusText}>No free games found right now. Check back soon!</p>
            </div>
          )}

          {!loading && !error && allGames.length > 0 && (
            <>
              {data.current.length > 0 && (
                <section style={styles.section}>
                  <h2 style={styles.sectionLabel}>
                    <span style={styles.dot} /> Currently Free
                  </h2>
                  <div style={styles.grid}>
                    {data.current.map((g) => (
                      <GameCard key={g.id} game={g} variant="current" />
                    ))}
                  </div>
                </section>
              )}

              {data.upcoming.length > 0 && (
                <section style={{ ...styles.section, marginTop: 56 }}>
                  <h2 style={{ ...styles.sectionLabel, color: '#ff6b35' }}>
                    <span style={{ ...styles.dot, background: '#ff6b35' }} /> Coming Next Week
                  </h2>
                  <div style={styles.grid}>
                    {data.upcoming.map((g) => (
                      <GameCard key={g.id} game={g} variant="upcoming" />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer style={styles.footer}>
          <p>Not affiliated with Epic Games · Data from the{' '}
            <a href="https://store.epicgames.com/en-US/free-games" target="_blank" rel="noopener noreferrer" style={{ color: '#00d4ff' }}>
              Epic Games Store
            </a>
          </p>
        </footer>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .game-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .game-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 48px var(--glow-color, rgba(0,212,255,0.2)) !important;
        }
        .game-card:hover .card-img {
          transform: scale(1.04);
        }
      `}</style>
    </>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: '100vh',
    position: 'relative',
    overflowX: 'hidden',
    background: '#080a0e',
  },
  noise: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat', backgroundSize: '200px 200px',
  },
  gridBg: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.04,
    backgroundImage: `linear-gradient(#00d4ff 1px, transparent 1px), linear-gradient(90deg, #00d4ff 1px, transparent 1px)`,
    backgroundSize: '60px 60px',
  },
  header: {
    position: 'relative', zIndex: 1, padding: '56px 40px 0',
    maxWidth: 1100, margin: '0 auto',
  },
  headerInner: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
    flexWrap: 'wrap', gap: 24,
  },
  eyebrow: {
    fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 500,
    letterSpacing: '0.25em', color: '#00d4ff', marginBottom: 10,
  },
  headline: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(64px, 10vw, 120px)',
    lineHeight: 0.9, letterSpacing: '0.02em', color: '#e8eaf0',
  },
  headerRight: { textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' },
  lastUpdated: { fontSize: 12, color: '#5a6278' },
  refreshBtn: {
    background: 'transparent', border: '1px solid #1e2530', color: '#5a6278',
    padding: '8px 16px', borderRadius: 6, cursor: 'pointer', fontSize: 13,
    fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.05em',
    transition: 'all 0.2s',
  },
  accentLine: {
    height: 2, marginTop: 36,
    background: 'linear-gradient(90deg, #00d4ff 0%, transparent 70%)',
  },
  main: {
    position: 'relative', zIndex: 1, padding: '48px 40px 80px',
    maxWidth: 1100, margin: '0 auto',
  },
  section: {},
  sectionLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500,
    letterSpacing: '0.2em', color: '#00d4ff', marginBottom: 24,
    display: 'flex', alignItems: 'center', gap: 8,
  },
  dot: {
    display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
    background: '#00d4ff', animation: 'pulse 2s infinite',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 24,
  },
  card: {
    display: 'block', position: 'relative', borderRadius: 12, overflow: 'hidden',
    background: '#0e1117', border: '1px solid #1e2530',
    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    animation: 'fadeUp 0.4s ease both',
  },
  cardTag: {
    position: 'absolute', top: 12, left: 12, zIndex: 2,
    fontSize: 10, fontWeight: 700, letterSpacing: '0.15em',
    padding: '4px 10px', borderRadius: 4,
  },
  imgWrap: { position: 'relative', width: '100%', paddingBottom: '52%', overflow: 'hidden' },
  img: {
    position: 'absolute', inset: 0, width: '100%', height: '100%',
    objectFit: 'cover', transition: 'transform 0.4s ease',
  },
  imgOverlay: { position: 'absolute', inset: 0 },
  imgPlaceholder: {
    position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#141820', border: '2px dashed',
  },
  cardBody: { padding: '20px 20px 24px' },
  cardTitle: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, letterSpacing: '0.03em',
    lineHeight: 1.1, color: '#e8eaf0',
  },
  originalPrice: {
    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, opacity: 0.9,
  },
  publisher: {
    fontSize: 12, color: '#5a6278', letterSpacing: '0.08em', marginTop: 4,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 13, color: '#7a8499', lineHeight: 1.6, marginTop: 12,
  },
  countdownWrap: { marginTop: 18 },
  countdownLabel: {
    fontSize: 10, letterSpacing: '0.2em', color: '#5a6278', display: 'block', marginBottom: 8,
  },
  countdownBlocks: { display: 'flex', gap: 8 },
  countdownBlock: {
    background: '#141820', border: '1px solid #1e2530', borderRadius: 6,
    padding: '6px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 48,
  },
  countdownNum: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: '#00d4ff', lineHeight: 1,
  },
  countdownUnit: { fontSize: 9, color: '#5a6278', letterSpacing: '0.1em', marginTop: 2 },
  dateRange: {
    marginTop: 18, fontSize: 12, letterSpacing: '0.1em', fontWeight: 500,
  },
  claimBtn: {
    marginTop: 20, display: 'block', padding: '12px 20px', borderRadius: 8,
    fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textAlign: 'center',
    transition: 'opacity 0.2s',
  },
  statusWrap: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '80px 0', gap: 16,
  },
  spinner: {
    width: 36, height: 36, border: '2px solid #1e2530',
    borderTopColor: '#00d4ff', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  statusText: { color: '#5a6278', fontSize: 14, letterSpacing: '0.05em' },
  errorBox: {
    background: 'rgba(255,77,77,0.06)', border: '1px solid rgba(255,77,77,0.2)',
    borderRadius: 10, padding: '32px 40px', textAlign: 'center',
  },
  retryBtn: {
    background: '#ff4d4d', color: '#fff', border: 'none', padding: '10px 24px',
    borderRadius: 6, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13,
  },
  footer: {
    position: 'relative', zIndex: 1, textAlign: 'center',
    padding: '32px 40px', borderTop: '1px solid #1e2530',
    color: '#2e3648', fontSize: 12, letterSpacing: '0.05em',
  },
};
