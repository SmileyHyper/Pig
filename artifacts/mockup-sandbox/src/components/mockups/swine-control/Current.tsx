import {
  CalendarDays,
  Clock3,
  Droplet,
  Home,
  List,
  Package,
  PlayCircle,
  RefreshCw,
  Settings,
  ShieldCheck,
} from "lucide-react";

import "./_group.css";

const demoSchedules = [
  { id: "feed-am", time: "06:00", kind: "Feeding", duration: "45 sec" },
  { id: "rinse-am", time: "08:00", kind: "Rinse", duration: "3 min" },
];

export function Current() {
  const now = new Date();
  const date = now
    .toLocaleDateString("en-PH", {
      weekday: "long",
      month: "short",
      day: "numeric",
    })
    .toUpperCase();

  return (
    <div className="swine-current">
      <div className="sc-statusbar">
        <span>9:41</span>
        <span>● ● ▰</span>
      </div>
      <div className="sc-native-header">Home</div>

      <main className="sc-content">
        <div className="sc-header">
          <div>
            <div className="sc-date">{date}</div>
            <h1 className="sc-title">Good morning, Paul</h1>
          </div>
          <div className="sc-avatar">PD</div>
        </div>

        <div className="sc-status">
          <span className="sc-dot" />
          <div className="sc-status-copy">
            <div className="sc-status-title">Farm system is online</div>
            <div className="sc-status-meta">ESP32 · Firebase live data</div>
          </div>
          <RefreshCw />
        </div>

        <h2 className="sc-section-label">TODAY AT A GLANCE</h2>
        <div className="sc-metrics">
          <div className="sc-metric">
            <div className="sc-metric-icon">
              <Package />
            </div>
            <strong className="sc-metric-value">74%</strong>
            <div className="sc-metric-label">Feed level</div>
            <div className="sc-metric-detail">Sufficient supply</div>
          </div>
          <div className="sc-metric">
            <div className="sc-metric-icon green">
              <Clock3 />
            </div>
            <strong className="sc-metric-value">12:15</strong>
            <div className="sc-metric-label">Next feeding</div>
            <div className="sc-metric-detail">Active routine</div>
          </div>
        </div>

        <div className="sc-section-heading">
          <h2 className="sc-section-label">QUICK CONTROLS</h2>
          <span className="sc-safety">
            <ShieldCheck />
            Safety timers on
          </span>
        </div>
        <div className="sc-actions">
          <button className="sc-action primary">
            <PlayCircle />
            Start feeding
          </button>
          <button className="sc-action">
            <Droplet />
            Start rinse
          </button>
        </div>

        <h2 className="sc-section-label">UPCOMING</h2>
        <div className="sc-upcoming">
          {demoSchedules.map((item) => (
            <div className="sc-schedule" key={item.id}>
              <span className="sc-time">{item.time}</span>
              <div className="sc-schedule-copy">
                <div className="sc-event">
                  {item.kind === "Feeding" ? "Feeding routine" : "Pen rinse cycle"}
                </div>
                <div className="sc-event-meta">Scheduled · {item.duration}</div>
              </div>
              <span className="sc-on">ON</span>
            </div>
          ))}
        </div>
      </main>

      <nav className="sc-tabbar">
        <span className="sc-tab active">
          <Home />
          Home
        </span>
        <span className="sc-tab">
          <CalendarDays />
          Schedules
        </span>
        <span className="sc-tab">
          <List />
          Activity
        </span>
        <span className="sc-tab">
          <Settings />
          Settings
        </span>
      </nav>
    </div>
  );
}
