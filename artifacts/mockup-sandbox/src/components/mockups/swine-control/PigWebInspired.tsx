import { useState } from "react";
import {
  Check,
  CircleHelp,
  Clock3,
  Droplets,
  House,
  List,
  Package,
  Play,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from "lucide-react";

const schedule = [
  { time: "06:00", title: "Feeding routine", detail: "Scheduled · 45 sec", kind: "feed" },
  { time: "08:00", title: "Pen rinse cycle", detail: "Scheduled · 3 min", kind: "rinse" },
];

const activity = [
  { time: "05:58", title: "Feeding cycle completed", detail: "Feeder · 45 seconds", kind: "feed" },
  { time: "Yesterday", title: "Pen rinse completed", detail: "Rinse system · 3 minutes", kind: "rinse" },
];

export function PigWebInspired() {
  const [activeTab, setActiveTab] = useState("Home");
  const [running, setRunning] = useState<"feed" | "rinse" | null>(null);
  const date = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).toUpperCase();

  const startAction = (action: "feed" | "rinse") => {
    setRunning(action);
    window.setTimeout(() => setRunning((current) => current === action ? null : current), action === "feed" ? 1800 : 2400);
  };

  return (
    <div className="pw-screen">
      <style>{`
        .pw-screen {
          --forest: #173d30;
          --forest-deep: #103226;
          --forest-mid: #285541;
          --cream: #f4f0e5;
          --paper: #fffdf6;
          --ink: #24372e;
          --muted: #788078;
          --line: #e7e1d3;
          --gold: #c4a45b;
          --gold-pale: #f3ead2;
          --green-pale: #e7eee5;
          min-height: 100dvh;
          width: 100%;
          max-width: 430px;
          margin: 0 auto;
          background: var(--cream);
          color: var(--ink);
          font-family: "DM Sans", "Avenir Next", sans-serif;
          overflow: hidden;
          position: relative;
          -webkit-font-smoothing: antialiased;
        }
        .pw-screen * { box-sizing: border-box; }
        .pw-scroll {
          min-height: 100dvh;
          overflow-y: auto;
          padding-bottom: 92px;
          scrollbar-width: none;
        }
        .pw-scroll::-webkit-scrollbar { display: none; }
        .pw-hero {
          background: var(--forest);
          color: var(--paper);
          padding: 10px 22px 34px;
          position: relative;
          overflow: hidden;
        }
        .pw-hero:after {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          right: -124px;
          top: 90px;
          border: 1px solid rgba(228, 212, 166, .13);
          border-radius: 50%;
          box-shadow: 0 0 0 22px rgba(228, 212, 166, .025), 0 0 0 46px rgba(228, 212, 166, .025);
          pointer-events: none;
        }
        .pw-statusbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 2px 22px;
          color: rgba(255,253,246,.92);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .02em;
        }
        .pw-status-icons { display: flex; align-items: center; gap: 5px; }
        .pw-signal { display: flex; align-items: end; height: 12px; gap: 2px; }
        .pw-signal i { display: block; width: 3px; border-radius: 2px; background: currentColor; }
        .pw-signal i:nth-child(1) { height: 4px; opacity: .55; }
        .pw-signal i:nth-child(2) { height: 7px; opacity: .75; }
        .pw-signal i:nth-child(3) { height: 10px; }
        .pw-battery { width: 16px; height: 8px; border: 1px solid currentColor; border-radius: 2px; position: relative; margin-left: 2px; }
        .pw-battery:before { content: ""; display: block; background: currentColor; height: 4px; width: 10px; margin: 1px; border-radius: 1px; }
        .pw-battery:after { content: ""; position: absolute; width: 2px; height: 4px; right: -3px; top: 1px; background: currentColor; border-radius: 0 2px 2px 0; }
        .pw-brandline { display: flex; align-items: center; justify-content: space-between; margin-bottom: 27px; }
        .pw-brand { display: flex; align-items: center; gap: 10px; }
        .pw-mark {
          width: 33px; height: 33px; border: 1px solid rgba(220,199,142,.72);
          border-radius: 10px 10px 10px 3px; color: #ddc98e; display: grid; place-items: center;
          font-family: "Space Mono", monospace; font-size: 11px; font-weight: 700; letter-spacing: -.08em;
        }
        .pw-brandname { font-size: 11px; line-height: 1.15; font-weight: 700; letter-spacing: .115em; text-transform: uppercase; }
        .pw-brandname span { display: block; color: #d3c291; font-size: 9px; font-weight: 500; letter-spacing: .19em; margin-top: 3px; }
        .pw-avatar { width: 35px; height: 35px; display: grid; place-items: center; border-radius: 50%; background: #315a46; border: 1px solid rgba(255,255,255,.16); color: #f5edd9; font-size: 11px; font-weight: 700; }
        .pw-date { color: #cfc69e; font-size: 9px; font-weight: 700; letter-spacing: .16em; margin-bottom: 7px; }
        .pw-greeting { margin: 0; font-size: 27px; letter-spacing: -.055em; line-height: 1.05; font-weight: 600; }
        .pw-hero-foot { margin-top: 17px; display: flex; align-items: center; gap: 8px; color: rgba(255,253,246,.72); font-size: 11px; }
        .pw-online-dot { height: 7px; width: 7px; border-radius: 50%; background: #b5c986; box-shadow: 0 0 0 3px rgba(181,201,134,.13); }
        .pw-hero-foot strong { color: #f0e9d7; font-weight: 600; }
        .pw-live-label { margin-left: auto; color: #d8c792; font: 9px "Space Mono", monospace; letter-spacing: .07em; display: flex; align-items: center; gap: 5px; }
        .pw-content { padding: 0 18px; margin-top: -13px; position: relative; }
        .pw-connection {
          border-radius: 13px; background: var(--paper); border: 1px solid rgba(44,70,54,.08);
          box-shadow: 0 6px 20px rgba(39,50,38,.07); min-height: 59px; padding: 12px 13px;
          display: flex; align-items: center; gap: 10px; margin-bottom: 22px;
        }
        .pw-connection-icon { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--green-pale); color: var(--forest-mid); }
        .pw-connection-copy { min-width: 0; flex: 1; }
        .pw-connection-title { font-size: 12px; font-weight: 700; line-height: 1.25; }
        .pw-connection-meta { color: var(--muted); font-size: 10px; margin-top: 2px; }
        .pw-connection-state { color: #52734f; font: 9px "Space Mono", monospace; letter-spacing: .04em; }
        .pw-section-head { display: flex; align-items: center; justify-content: space-between; margin: 0 1px 10px; }
        .pw-section-title { margin: 0; color: #737b6e; font-size: 9px; letter-spacing: .17em; font-weight: 700; }
        .pw-section-note { color: #a49770; font: 9px "Space Mono", monospace; }
        .pw-overview {
          background: var(--paper); border: 1px solid var(--line); border-radius: 15px;
          display: grid; grid-template-columns: 1.05fr .95fr; overflow: hidden; margin-bottom: 21px;
        }
        .pw-feed-card { padding: 15px 14px 14px; position: relative; }
        .pw-feed-card:after { content: ""; position: absolute; right: 0; top: 15px; bottom: 15px; width: 1px; background: var(--line); }
        .pw-metric-top { display: flex; justify-content: space-between; align-items: center; }
        .pw-icon-small { width: 27px; height: 27px; border-radius: 8px; color: #8a6c2d; background: var(--gold-pale); display: grid; place-items: center; }
        .pw-mono { color: #8c876f; font: 9px "Space Mono", monospace; }
        .pw-feed-number { margin-top: 10px; display: flex; align-items: baseline; gap: 3px; color: var(--forest); font-size: 31px; line-height: 1; letter-spacing: -.06em; font-weight: 700; }
        .pw-percent { color: #718075; font: 11px "Space Mono", monospace; letter-spacing: 0; }
        .pw-metric-label { margin-top: 5px; color: #606e62; font-size: 11px; font-weight: 600; }
        .pw-meter { height: 4px; border-radius: 4px; background: #e9e4d9; margin-top: 11px; overflow: hidden; }
        .pw-meter i { display: block; height: 100%; width: 74%; border-radius: inherit; background: var(--gold); }
        .pw-metric-foot { display: flex; align-items: center; gap: 5px; color: #637c58; margin-top: 8px; font-size: 9px; font-weight: 600; }
        .pw-next-card { padding: 15px 13px; display: flex; flex-direction: column; }
        .pw-next-icon { width: 27px; height: 27px; display: grid; place-items: center; border-radius: 8px; background: var(--green-pale); color: var(--forest-mid); }
        .pw-next-time { margin-top: auto; padding-top: 10px; color: var(--forest); font: 22px "Space Mono", monospace; letter-spacing: -.09em; }
        .pw-next-label { color: #606e62; margin-top: 4px; font-size: 10px; font-weight: 600; }
        .pw-next-detail { color: #889087; font-size: 9px; margin-top: 3px; }
        .pw-section-row { display: flex; align-items: center; justify-content: space-between; margin: 0 1px 10px; }
        .pw-safety { display: flex; align-items: center; gap: 4px; color: #7b7868; font-size: 9px; }
        .pw-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 21px; }
        .pw-action {
          appearance: none; border: 1px solid var(--forest); background: var(--forest); color: #fffdf6;
          min-height: 47px; padding: 0 11px; border-radius: 11px; display: flex; align-items: center;
          justify-content: center; gap: 8px; font: 600 11px "DM Sans", sans-serif; cursor: pointer;
          transition: transform .18s ease, opacity .18s ease;
        }
        .pw-action:active { transform: scale(.98); }
        .pw-action.secondary { background: transparent; color: var(--forest); border-color: #c9d0c5; }
        .pw-action:disabled { opacity: .67; cursor: default; }
        .pw-action-icon { display: grid; place-items: center; }
        .pw-list-card { background: var(--paper); border: 1px solid var(--line); border-radius: 14px; padding: 0 13px; margin-bottom: 21px; }
        .pw-schedule-item { min-height: 59px; display: flex; align-items: center; }
        .pw-schedule-item + .pw-schedule-item { border-top: 1px solid #eee9df; }
        .pw-time { width: 53px; color: var(--forest); font: 11px "Space Mono", monospace; }
        .pw-schedule-mark { height: 27px; width: 27px; margin-right: 9px; display: grid; place-items: center; border-radius: 8px; color: #8a6c2d; background: var(--gold-pale); }
        .pw-schedule-mark.rinse { color: #53745e; background: var(--green-pale); }
        .pw-schedule-copy { flex: 1; min-width: 0; }
        .pw-schedule-name { color: #334338; font-size: 10px; font-weight: 700; }
        .pw-schedule-meta { color: #92958a; font-size: 9px; margin-top: 3px; }
        .pw-on { border-radius: 5px; padding: 4px 5px; background: #e7eee5; color: #5b7654; font: 8px "Space Mono", monospace; }
        .pw-devices { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 0 0 20px; }
        .pw-device { min-height: 68px; background: rgba(255,253,246,.6); border: 1px solid #e5dfd1; border-radius: 11px; padding: 10px; }
        .pw-device-heading { display: flex; align-items: center; justify-content: space-between; color: #798075; font-size: 9px; }
        .pw-device-name { color: #314338; font-size: 11px; font-weight: 700; margin-top: 7px; }
        .pw-device-status { color: #728066; font-size: 9px; margin-top: 2px; display: flex; align-items: center; gap: 5px; }
        .pw-device-status i { width: 5px; height: 5px; background: #87a36d; border-radius: 50%; }
        .pw-activity { margin-bottom: 12px; }
        .pw-activity-item { display: flex; align-items: center; gap: 10px; min-height: 49px; border-bottom: 1px solid #e6dfd2; }
        .pw-activity-item:last-child { border-bottom: 0; }
        .pw-activity-icon { width: 27px; height: 27px; border-radius: 8px; display: grid; place-items: center; color: #866c39; background: #eee7d5; }
        .pw-activity-icon.rinse { color: #55705a; background: #e4ebe1; }
        .pw-activity-copy { flex: 1; }
        .pw-activity-title { font-size: 10px; color: #36453a; font-weight: 650; }
        .pw-activity-meta { color: #92958a; font-size: 9px; margin-top: 3px; }
        .pw-activity-time { color: #878777; font: 8px "Space Mono", monospace; align-self: flex-start; padding-top: 12px; }
        .pw-bottom-nav {
          position: fixed; z-index: 2; bottom: 0; left: 50%; transform: translateX(-50%);
          width: min(100%, 430px); padding: 9px 17px max(12px, env(safe-area-inset-bottom));
          min-height: 67px; background: rgba(255,253,246,.97); border-top: 1px solid #e5dfd2;
          display: grid; grid-template-columns: repeat(4, 1fr); backdrop-filter: blur(12px);
        }
        .pw-tab { border: 0; background: transparent; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #98998e; font: 9px "DM Sans", sans-serif; cursor: pointer; }
        .pw-tab.active { color: var(--forest); font-weight: 700; }
        .pw-tab.active:after { content: ""; position: absolute; bottom: 4px; width: 15px; height: 2px; border-radius: 2px; background: var(--gold); }
        @media (min-width: 431px) {
          .pw-screen { min-height: 844px; box-shadow: 0 18px 60px rgba(35,47,37,.12); }
          .pw-bottom-nav { width: 430px; }
        }
      `}</style>

      <div className="pw-scroll">
        <header className="pw-hero">
          <div className="pw-statusbar">
            <span>9:41</span>
            <span className="pw-status-icons" aria-label="Mobile signal and battery">
              <span className="pw-signal"><i /><i /><i /></span>
              <Wifi size={13} strokeWidth={2.4} />
              <span className="pw-battery" />
            </span>
          </div>
          <div className="pw-brandline">
            <div className="pw-brand">
              <div className="pw-mark">SF</div>
              <div className="pw-brandname">Swine Farm<span>Control</span></div>
            </div>
            <div className="pw-avatar">PD</div>
          </div>
          <div className="pw-date">{date}</div>
          <h1 className="pw-greeting">Good morning, Paul</h1>
          <div className="pw-hero-foot">
            <span className="pw-online-dot" />
            <strong>Farm system is online</strong>
            <span className="pw-live-label"><span className="pw-online-dot" />LIVE</span>
          </div>
        </header>

        <main className="pw-content">
          <div className="pw-connection">
            <div className="pw-connection-icon"><Wifi size={15} /></div>
            <div className="pw-connection-copy">
              <div className="pw-connection-title">Firebase connection</div>
              <div className="pw-connection-meta">ESP32 · Live data</div>
            </div>
            <span className="pw-connection-state">CONNECTED</span>
            <RefreshCw size={14} color="#879083" />
          </div>

          <div className="pw-section-head">
            <h2 className="pw-section-title">TODAY AT A GLANCE</h2>
            <span className="pw-section-note">01 / TODAY</span>
          </div>
          <section className="pw-overview" aria-label="Farm overview">
            <div className="pw-feed-card">
              <div className="pw-metric-top">
                <div className="pw-icon-small"><Package size={15} /></div>
                <span className="pw-mono">SUPPLY</span>
              </div>
              <div className="pw-feed-number">74<span className="pw-percent">%</span></div>
              <div className="pw-metric-label">Feed level</div>
              <div className="pw-meter"><i /></div>
              <div className="pw-metric-foot"><Check size={11} /> Sufficient supply</div>
            </div>
            <div className="pw-next-card">
              <div className="pw-metric-top">
                <div className="pw-next-icon"><Clock3 size={15} /></div>
                <span className="pw-mono">NEXT UP</span>
              </div>
              <div className="pw-next-time">12:15</div>
              <div className="pw-next-label">Next feeding</div>
              <div className="pw-next-detail">Active routine</div>
            </div>
          </section>

          <div className="pw-section-row">
            <h2 className="pw-section-title">QUICK CONTROLS</h2>
            <span className="pw-safety"><ShieldCheck size={12} /> Safety timers on</span>
          </div>
          <div className="pw-actions">
            <button className="pw-action" disabled={!!running} onClick={() => startAction("feed")}>
              <span className="pw-action-icon"><Play size={15} fill="currentColor" /></span>
              {running === "feed" ? "Feeding…" : "Start feeding"}
            </button>
            <button className="pw-action secondary" disabled={!!running} onClick={() => startAction("rinse")}>
              <span className="pw-action-icon"><Droplets size={16} /></span>
              {running === "rinse" ? "Rinsing…" : "Start rinse"}
            </button>
          </div>

          <div className="pw-section-head">
            <h2 className="pw-section-title">EQUIPMENT</h2>
            <span className="pw-section-note">2 ONLINE</span>
          </div>
          <section className="pw-devices" aria-label="Equipment status">
            <div className="pw-device">
              <div className="pw-device-heading"><Package size={13} /> FEEDING</div>
              <div className="pw-device-name">Feeder</div>
              <div className="pw-device-status"><i /> Ready</div>
            </div>
            <div className="pw-device">
              <div className="pw-device-heading"><Droplets size={13} /> CLEANING</div>
              <div className="pw-device-name">Rinse system</div>
              <div className="pw-device-status"><i /> Ready</div>
            </div>
          </section>

          <div className="pw-section-head">
            <h2 className="pw-section-title">UPCOMING</h2>
            <span className="pw-section-note">SCHEDULE</span>
          </div>
          <section className="pw-list-card" aria-label="Upcoming schedule">
            {schedule.map((item) => (
              <div className="pw-schedule-item" key={item.time}>
                <span className="pw-time">{item.time}</span>
                <div className={`pw-schedule-mark ${item.kind === "rinse" ? "rinse" : ""}`}>
                  {item.kind === "feed" ? <Package size={14} /> : <Droplets size={14} />}
                </div>
                <div className="pw-schedule-copy">
                  <div className="pw-schedule-name">{item.title}</div>
                  <div className="pw-schedule-meta">{item.detail}</div>
                </div>
                <span className="pw-on">ON</span>
              </div>
            ))}
          </section>

          <div className="pw-section-head">
            <h2 className="pw-section-title">RECENT ACTIVITY</h2>
            <span className="pw-section-note">LATEST</span>
          </div>
          <section className="pw-activity" aria-label="Recent activity">
            {activity.map((item) => (
              <div className="pw-activity-item" key={item.title}>
                <div className={`pw-activity-icon ${item.kind === "rinse" ? "rinse" : ""}`}>
                  {item.kind === "feed" ? <Package size={14} /> : <Droplets size={14} />}
                </div>
                <div className="pw-activity-copy">
                  <div className="pw-activity-title">{item.title}</div>
                  <div className="pw-activity-meta">{item.detail}</div>
                </div>
                <span className="pw-activity-time">{item.time}</span>
              </div>
            ))}
          </section>
        </main>
      </div>

      <nav className="pw-bottom-nav" aria-label="Main navigation">
        {[
          { label: "Home", icon: House },
          { label: "Schedules", icon: Clock3 },
          { label: "Activity", icon: List },
          { label: "Settings", icon: CircleHelp },
        ].map(({ label, icon: Icon }) => (
          <button
            className={`pw-tab ${activeTab === label ? "active" : ""}`}
            key={label}
            onClick={() => setActiveTab(label)}
            aria-current={activeTab === label ? "page" : undefined}
          >
            <Icon size={17} strokeWidth={activeTab === label ? 2.1 : 1.8} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
