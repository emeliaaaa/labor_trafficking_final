
const { useEffect, useRef, useState } = React;
const {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell
} = Recharts;

const COLORS = window.COLORS;

// ---------- helpers ----------
function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function band(progress, start, end, feather = 0.1) {
  if (progress <= start - feather || progress >= end + feather) return 0;
  if (progress >= start && progress <= end) return 1;
  if (progress < start) return smoothstep(start - feather, start, progress);
  return 1 - smoothstep(end, end + feather, progress);
}
function sequencedOpacity(progress, start, end, fade = 0.045, gap = 0.02) {
  const safeFade = Math.max(0.0001, fade);
  const safeGap = Math.max(0, gap);
  const fadeInStart = start + safeGap / 2;
  const fadeInEnd = fadeInStart + safeFade;
  const fadeOutEnd = end - safeGap / 2;
  const fadeOutStart = fadeOutEnd - safeFade;

  if (progress < fadeInStart || progress > fadeOutEnd) return 0;
  if (progress <= fadeInEnd) return smoothstep(fadeInStart, fadeInEnd, progress);
  if (progress >= fadeOutStart) return 1 - smoothstep(fadeOutStart, fadeOutEnd, progress);
  return 1;
}

function revealClipForFrame(progress, index, totalFrames, holdStart = 0.72, revealEnd = 0.96) {
  const totalTransitions = Math.max(1, totalFrames - 1);
  const scaled = clamp(progress) * totalTransitions;
  const baseIndex = Math.floor(Math.min(totalTransitions, scaled));
  const local = scaled - baseIndex;
  const reveal = smoothstep(holdStart, revealEnd, local);

  if (index < baseIndex) return { opacity: 1, clip: 'inset(0 0 0 0)' };
  if (index === baseIndex) return { opacity: 1, clip: 'inset(0 0 0 0)' };
  if (index === baseIndex + 1) {
    const hiddenRight = (1 - reveal) * 100;
    return { opacity: 1, clip: `inset(0 ${hiddenRight}% 0 0)` };
  }
  return { opacity: 0, clip: 'inset(0 100% 0 0)' };
}

function getSectionProgress(element) {
  if (!element) return 0;
  const rect = element.getBoundingClientRect();
  const total = Math.max(1, rect.height - window.innerHeight);
  return clamp((-rect.top) / total);
}

function useScrollY() {
  const [scrollY, setScrollY] = useState(window.scrollY || 0);

  useEffect(() => {
    let frame = null;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        frame = null;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return scrollY;
}

function useSectionProgress(ref) {
  const scrollY = useScrollY();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(getSectionProgress(ref.current));
  }, [scrollY, ref]);

  return progress;
}

function Layer({ opacity = 1, x = 0, y = 0, scale = 1, style = {}, children }) {
  const extraTransform = style.transform || "";
  const restStyle = { ...style };
  delete restStyle.transform;

  return (
    <div
      className="absolute-layer"
      style={{
        opacity,
        transform: `translate(${x}px, ${y}px) scale(${scale}) ${extraTransform}`.trim(),
        ...restStyle
      }}
    >
      {children}
    </div>
  );
}

// ---------- intro ----------
function HeroSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);

  return (
    <section ref={ref} className="story-section h-240">
      <div className="sticky-pane">
        <div className="stage">
          <Layer
            opacity={band(progress, 0.06, 0.48, 0.14)}
            y={lerp(12, -26, smoothstep(0.05, 0.95, progress))}
            style={{ left: "50%", top: "14%", width: "min(900px, 80vw)", transform: "translateX(-50%)", textAlign: "center" }}
          >
            <h1 className="display-xl">AS WE SPEAK, 50 MILLION PEOPLE ARE CURRENTLY LIVING MODERN-DAY SLAVERY.</h1>
          </Layer>

          <Layer
            opacity={band(progress, 0.28, 0.98, 0.12)}
            y={lerp(24, 0, smoothstep(0.28, 0.44, progress))}
            style={{ left: "50%", top: "38%", width: "min(980px, 82vw)", transform: "translateX(-50%)", textAlign: "center" }}
          >
            <p className="lead hero-subhead hero-subhead-wide"><strong>28 million of these individuals are victims of forced labor trafficking.</strong></p>
          </Layer>

          <Layer
            opacity={band(progress, 0.28, 0.98, 0.12)}
            y={lerp(120, 18, smoothstep(0.28, 0.96, progress))}
            style={{ left: "48.4%", bottom: "-34%", width: "110vw", transform: "translateX(-50%)" }}
          >
            <img className="hero-crowd" src="images/labor_trafficking_crowd.png" alt="Crowd illustration" />
          </Layer>
        </div>
      </div>
    </section>
  );
}

function DefinitionSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const items = [
    ["images/force.png", "force", 0.24],
    ["images/deception.png", "deception", 0.34],
    ["images/coercion.png", "coercion", 0.44]
  ];

  return (
    <section ref={ref} className="story-section h-220">
      <div className="sticky-pane">
        <div className="stage">
          <div className="definition-row">
            <div className="definition-copy">
              <Layer opacity={band(progress, 0.08, 0.95, 0.16)} x={lerp(20, 0, smoothstep(0.06, 0.24, progress))}>
                <h2 className="display-lg">FORCED LABOR HAPPENS WHEN PEOPLE ARE MADE TO WORK AGAINST THEIR WILL.</h2>
                <p className="lead" style={{ marginTop: "1.3rem", opacity: band(progress, 0.26, 0.95, 0.14) }}>
                  This is often through force, deception, or coercion.
                </p>
              </Layer>
            </div>

            <div className="icon-strip">
              {items.map(([src, label, start]) => (
                <Layer
                  key={label}
                  opacity={band(progress, start, 0.98, 0.13)}
                  y={lerp(26, 0, smoothstep(start - 0.08, start + 0.08, progress))}
                  style={{ position: "relative", flex: 1 }}
                >
                  <div className="icon-pill">
                    <img src={src} alt={label} />
                    <div className="icon-pill-label">{label}</div>
                  </div>
                </Layer>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuestionSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);

  return (
    <section ref={ref} className="story-section h-180">
      <div className="sticky-pane">
        <div className="stage">
          <Layer
            opacity={band(progress, 0.14, 0.9, 0.18)}
            y={lerp(34, 0, smoothstep(0.1, 0.35, progress))}
            style={{ left: "50%", top: "38%", width: "min(760px, 86vw)", transform: "translateX(-50%)", textAlign: "center" }}
          >
            <h2 className="display-lg">But who do these victims of forced labor tend to be?</h2>
          </Layer>
        </div>
      </div>
    </section>
  );
}

// ---------- demographics ----------
function GenderSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);

  return (
    <section ref={ref} className="story-section h-220">
      <div className="sticky-pane">
        <div className="stage">
          <Layer opacity={band(progress, 0.08, 0.92, 0.15)} y={lerp(20, 0, smoothstep(0.08, 0.28, progress))} style={{ left: "50%", transform: "translateX(-50%)" }} className="gender-intro">
            <div className="gender-intro">
              <h2 className="display-lg">THE REALITY: LABOR TRAFFICKING AFFECTS NEARLY ALL DEMOGRAPHICS.</h2>
              <p className="lead" style={{ marginTop: "1rem" }}>
                Of the labor trafficking victims identified in the Counter Trafficking Data Collaborative (CTDC) dataset, victims were:
              </p>
            </div>
          </Layer>

          <div className="gender-row">
            {window.GENDER_SUMMARY.map((item, index) => (
              <Layer
                key={item.label}
                opacity={band(progress, 0.24 + index * 0.04, 0.95, 0.12)}
                y={lerp(24 + index * 6, 0, smoothstep(0.22, 0.42, progress))}
                style={{ position: "relative", flex: 1 }}
              >
                <div className="gender-card">
                  <img src={item.icon} alt={item.label} />
                  <div className="gender-number">{item.percent}%</div>
                  <div className="gender-label">{item.label}</div>
                </div>
              </Layer>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PyramidTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;

  const row = payload[0].payload;
  const key = payload[0].dataKey === "Male" ? "Male" : "Female";
  const pctAll = key === "Male" ? row.malePctAll : row.femalePctAll;
  const withinAge = key === "Male" ? row.maleWithinAge : row.femaleWithinAge;
  const count = key === "Male" ? row.maleCount : row.femaleCount;

  return (
    <div style={{ background: "white", border: "1px solid #e8dde6", borderRadius: "20px", padding: "12px 14px", boxShadow: "0 12px 30px rgba(76,28,79,0.10)" }}>
      <div style={{ fontFamily: "AgrandirCustom, Arial, sans-serif", fontWeight: 700, marginBottom: 4 }}>{key} {row.ageBroad}</div>
      <div style={{ color: COLORS.muted, lineHeight: 1.45 }}>
        <div>{pctAll.toFixed(2)}% of all labor trafficking victims</div>
        <div>{withinAge.toFixed(2)}% within this age group</div>
        <div>Count: {count.toLocaleString()}</div>
      </div>
    </div>
  );
}

function PyramidSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const [hoveredAge, setHoveredAge] = useState(null);

  let noteText = "How to read: if the bar for the group of men aged 21-23 is at 4%, this means that 4% of all labor trafficking victims in the dataset were men aged 21-23.";
  if (progress > 0.34 && progress < 0.66) {
    noteText = "Most notably, men ages 30-38 make up the largest proportion of labor trafficking victims (22.44%), with women ages 30-38 following behind (12.86%). For both men and women, peak physical performance is said to occur around age 35. This combined with the likeliness of this age group having a family to tend to, 30-38 year-olds have become a prime target for traffickers worldwide.";
  } else if (progress >= 0.66) {
    noteText = "Scarily, the proportions of 9-17 year-olds that are victims of labor trafficking are rather high (14.62% of all labor trafficking victims). Minors are often targeted due to being in vulnerable transitions which often lack security and legal protection. As a result, these children are easy to manipulate and use for cheap labor.";
  }

  const highlightAge = hoveredAge || (progress >= 0.66 ? "9--17" : progress > 0.34 ? "30--38" : null);

  return (
    <section ref={ref} className="story-section h-260">
      <div className="sticky-pane">
        <div className="stage">
          <Layer opacity={band(progress, 0.05, 0.98, 0.12)} y={lerp(22, 0, smoothstep(0.05, 0.2, progress))} style={{ left: "50%", transform: "translateX(-50%)" }}>
            <div className="pyramid-top">
              <h2 className="display-md">While labor trafficking patterns shift across age, they are far from evenly distributed.</h2>
            </div>
          </Layer>

          <div className="pyramid-grid">
            <div className="chart-card pyramid-card">
              <div className="pyramid-side-symbol pyramid-side-symbol-left">♂</div>
              <div className="pyramid-side-symbol pyramid-side-symbol-right">♀</div>
              <div className="pyramid-chart-label">Left (men) and right (women) grouped by age.</div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={window.PYRAMID_DATA} layout="vertical" margin={{ top: 42, right: 34, left: 26, bottom: 28 }} barCategoryGap={10}>
                  <CartesianGrid stroke={COLORS.line} strokeDasharray="2 6" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[-25, 25]}
                    tickFormatter={(value) => `${Math.abs(value)}%`}
                    tick={{ fill: COLORS.muted, fontSize: 12, fontFamily: "AgrandirCustom, Arial, sans-serif" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="ageBroad"
                    type="category"
                    tick={{ fill: COLORS.text, fontSize: 13, fontFamily: "AgrandirCustom, Arial, sans-serif" }}
                    axisLine={false}
                    tickLine={false}
                    width={86}
                  />
                  <ReferenceLine x={0} stroke={COLORS.line} strokeWidth={1.6} />
                  <Tooltip shared={false} cursor={{ fill: "rgba(127,155,127,0.09)" }} content={<PyramidTooltip />} isAnimationActive={false} />
                  <Bar dataKey="Male" radius={[8, 0, 0, 8]} isAnimationActive={true} animationDuration={900}>
                    {window.PYRAMID_DATA.map((row) => (
                      <Cell
                        key={`m-${row.ageBroad}`}
                        fill={row.ageBroad === highlightAge ? COLORS.plum : "#d4c6d1"}
                        style={{ cursor: "pointer" }}
                        onMouseEnter={() => setHoveredAge(row.ageBroad)}
                        onMouseLeave={() => setHoveredAge(null)}
                      />
                    ))}
                  </Bar>
                  <Bar dataKey="Female" radius={[0, 8, 8, 0]} isAnimationActive={true} animationDuration={900}>
                    {window.PYRAMID_DATA.map((row) => (
                      <Cell
                        key={`f-${row.ageBroad}`}
                        fill={row.ageBroad === highlightAge ? COLORS.sage : "#b8cfb7"}
                        style={{ cursor: "pointer" }}
                        onMouseEnter={() => setHoveredAge(row.ageBroad)}
                        onMouseLeave={() => setHoveredAge(null)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="note-card pyramid-note-card">
              <h4>Note</h4>
              <p className="copy">{noteText}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- labor type slideshow ----------
function LaborTypeSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const frames = window.LABOR_FRAMES;
  const totalFrames = Math.max(1, frames.length);
  const totalTransitions = Math.max(1, totalFrames - 1);
  const scaled = clamp(progress) * totalTransitions;
  const currentFrame = Math.min(totalFrames - 1, Math.floor(scaled + 0.0001));
  const local = scaled - Math.floor(Math.min(totalTransitions, scaled));

  return (
    <section ref={ref} className="story-section h-340">
      <div className="sticky-pane">
        <div className="stage">
          <div className="labor-layout">
            <div className="static-panel">
              <div className="visual-card dark reveal-visual-card">
                {frames.map((frame, index) => {
                  const revealState = revealClipForFrame(progress, index, frames.length, 0.88, 0.985);

                  return (
                    <img
                      key={frame.image}
                      className="frame-image reveal-frame-image"
                      src={frame.image}
                      alt={frame.title}
                      style={{
                        opacity: revealState.opacity,
                        clipPath: revealState.clip,
                        WebkitClipPath: revealState.clip
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="frame-copy frame-copy-with-photo">
              {frames.map((frame, index) => {
                const isActive = index === currentFrame;

                return (
                  <div
                    key={frame.title}
                    className="frame-copy-inner"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: `translateY(${isActive ? 0 : 8}px)`,
                      pointerEvents: isActive ? "auto" : "none",
                      transition: "opacity 0.22s ease-out, transform 0.22s ease-out"
                    }}
                  >
                    <div className="frame-copy-text">
                      <h2 className="display-md">{frame.title}</h2>
                      <p className="copy">{frame.body}</p>
                      {frame.detail ? <p className="copy"><strong>{frame.detail}</strong></p> : null}
                    </div>
                    <div className="side-photo side-photo-below-text">
                      {frame.sideImage ? <img src={frame.sideImage} alt="" /> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- maps ----------
function makeMapSpec(mode) {
  if (mode === "nonDomestic") {
    const rows = window.NON_DOMESTIC_MAP;
    return {
      locations: rows.map((d) => d.country),
      z: rows.map((d) => d.percent),
      colorscale: [[0, "#ead8e8"], [0.4, "#c79abf"], [0.7, "#8d5a8a"], [1, "#4c1c4f"]],
      title: "A CLOSER LOOK: Where are non-domestic labor trafficking victims coming from?",
      subtitle: "% of a country’s labor trafficking victims that were trafficked abroad.",
      colorbarTitle: "% trafficked abroad",
      buttonColor: "plum",
      hovertemplate: "<b>%{location}</b><br>% trafficked abroad: %{z:.1f}%<extra></extra>"
    };
  }

  if (mode === "domestic") {
    const rows = window.DOMESTIC_MAP.map((d) => ({ country: d.citizenship_country, percent: d.dom_labor_percentage }));
    return {
      locations: rows.map((d) => d.country),
      z: rows.map((d) => d.percent),
      colorscale: [[0, "#edf5ea"], [0.4, "#bfd6b8"], [0.72, "#8fad87"], [1, "#6e8d6d"]],
      title: "A CLOSER LOOK: Which countries have the most domestic labor trafficking?",
      subtitle: "% of a country’s labor trafficking victims that were trafficked in their country of citizenship.",
      colorbarTitle: "% trafficked domestically",
      buttonColor: "sage",
      hovertemplate: "<b>%{location}</b><br>% domestic labor trafficking: %{z:.1f}%<extra></extra>"
    };
  }

  const rows = window.FOREIGN_NATIONALS_MAP.map((d) => ({ country: d.exploitation_country, percent: d.foreign_percentage }));
  return {
    locations: rows.map((d) => d.country),
    z: rows.map((d) => d.percent),
    colorscale: [[0, "#ecf1f5"], [0.4, "#b7c8d7"], [0.72, "#879db0"], [1, "#657b92"]],
    title: "A CLOSER LOOK: Of all the victims exploited for labor in a country, what % of them were foreign?",
    subtitle: "% of victims that were labor trafficked in a country as foreign nationals.",
    colorbarTitle: "% foreign nationals",
    buttonColor: "slate",
    hovertemplate: "<b>%{location}</b><br>% foreign nationals: %{z:.1f}%<extra></extra>"
  };
}

function MapSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const [mode, setMode] = useState("nonDomestic");
  const plotRef = useRef(null);

  useEffect(() => {
    const element = plotRef.current;
    if (!element) return;

    const spec = makeMapSpec(mode);

    Plotly.react(
      element,
      [{
        type: "choropleth",
        locationmode: "country names",
        locations: spec.locations,
        z: spec.z,
        colorscale: spec.colorscale,
        zmin: 0,
        zmax: 100,
        marker: { line: { color: "white", width: 0.55 } },
        colorbar: { title: { text: spec.colorbarTitle, side: "top", font: { size: 11 } }, ticksuffix: "%", outlinewidth: 0, thickness: 12, len: 0.48, x: 0.98, y: 0.54, tickfont: { size: 10 } },
        hovertemplate: spec.hovertemplate
      }],
      {
        paper_bgcolor: "white",
        plot_bgcolor: "white",
        margin: { t: 0, r: 0, b: 0, l: 0 },
        geo: {
          projection: { type: "natural earth" },
          showframe: false,
          showcoastlines: false,
          showcountries: true,
          countrycolor: "white",
          bgcolor: "white",
          showland: true,
          landcolor: "#dde1e4",
          showocean: true,
          oceancolor: "white"
        }
      },
      { displayModeBar: false, responsive: true, scrollZoom: false }
    );
  }, [mode]);

  const spec = makeMapSpec(mode);

  return (
    <section ref={ref} className="story-section h-240">
      <div className="sticky-pane">
        <div className="stage">
          <div className="map-layout">
            <Layer opacity={band(progress, 0.06, 0.98, 0.14)} y={lerp(20, 0, smoothstep(0.05, 0.24, progress))} style={{ position: "relative" }}>
              <div className="map-card">
                <h2 className="display-md">{spec.title}</h2>
                <p className="copy" style={{ marginTop: "1rem" }}>{spec.subtitle}</p>

                <div className="button-row">
                  <button className={`mode-btn ${mode === "nonDomestic" ? "active plum" : ""}`} onClick={() => setMode("nonDomestic")}>Non-Domestic Victims</button>
                  <button className={`mode-btn ${mode === "domestic" ? "active sage" : ""}`} onClick={() => setMode("domestic")}>Domestic Exploitation</button>
                  <button className={`mode-btn ${mode === "foreign" ? "active slate" : ""}`} onClick={() => setMode("foreign")}>Exploited Foreign Nationals</button>
                </div>

                <p className="legend-text">Light gray countries indicate no mapped value in the current dataset.</p>
              </div>
            </Layer>

            <div className="plot-shell">
              <div ref={plotRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- bordering ----------
function BorderSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);

  return (
    <section ref={ref} className="story-section h-200">
      <div className="sticky-pane">
        <div className="stage">
          <div className="border-panel">
            <Layer opacity={band(progress, 0.06, 0.96, 0.16)} y={lerp(22, 0, smoothstep(0.05, 0.24, progress))} style={{ position: "relative" }}>
              <h2 className="display-lg">HOW DO NON-DOMESTIC LABOR-TRAFFICKING RELATIONSHIPS VARY BETWEEN BORDERING AND NON-BORDERING COUNTRIES?</h2>
              <p className="lead" style={{ marginTop: "1.4rem" }}>Due to proximity, bordering countries take a slight lead in labor trafficking.</p>
            </Layer>

            <div className="border-icons">
              <Layer opacity={band(progress, 0.22, 0.98, 0.14)} y={lerp(24, 0, smoothstep(0.22, 0.38, progress))} style={{ position: "relative" }}>
                <div className="border-card">
                  <img src="images/bordering_icon.png" alt="Bordering countries icon" />
                  <div className="display-md">bordering (53%)</div>
                </div>
              </Layer>
              <Layer opacity={band(progress, 0.30, 0.98, 0.14)} y={lerp(24, 0, smoothstep(0.30, 0.46, progress))} style={{ position: "relative" }}>
                <div className="border-card">
                  <img src="images/non_bordering_icon.png" alt="Non-bordering countries icon" />
                  <div className="display-md">non-bordering (47%)</div>
                </div>
              </Layer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- anchored stories ----------
function StorySection({ sectionClass = "h-260", imageSrc, frames, withMiddleEastMap = false }) {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const plotRef = useRef(null);
  const segment = 1 / frames.length;

  useEffect(() => {
    if (!withMiddleEastMap || !plotRef.current) return;

    const rows = window.INDONESIA_MIDDLE_EAST;

    Plotly.react(
      plotRef.current,
      [{
        type: "choropleth",
        locationmode: "country names",
        locations: rows.map((d) => d.country),
        z: rows.map((d) => d.percent_of_all_abroad),
        colorscale: [[0, "#edf5ea"], [0.4, "#c7dbc1"], [0.72, "#98b28f"], [1, "#7f9b7f"]],
        zmin: 0,
        zmax: Math.max(...rows.map((d) => d.percent_of_all_abroad)),
        marker: { line: { color: "white", width: 0.8 } },
        colorbar: { title: { text: "% of Indonesia's victims abroad", side: "top", font: { size: 11 } }, ticksuffix: "%", outlinewidth: 0, thickness: 12, len: 0.45, x: 0.98, y: 0.52, tickfont: { size: 10 } },
        customdata: rows.map((d) => [d.count, d.percent_within_me]),
        hovertemplate: "<b>%{location}</b><br>% of Indonesia's victims abroad: %{z:.1f}%<br>Count: %{customdata[0]}<br>% within Middle East: %{customdata[1]:.1f}%<extra></extra>"
      }],
      {
        paper_bgcolor: "white",
        plot_bgcolor: "white",
        margin: { t: 0, r: 0, b: 0, l: 0 },
        geo: {
          projection: { type: "mercator", scale: 2.15 },
          center: { lon: 49, lat: 24 },
          lonaxis: { range: [18, 72] },
          lataxis: { range: [0, 42] },
          showframe: false,
          showcoastlines: false,
          showcountries: true,
          countrycolor: "white",
          bgcolor: "white",
          showland: true,
          landcolor: "#dbe5d8",
          showocean: true,
          oceancolor: "white"
        }
      },
      { displayModeBar: false, responsive: true, scrollZoom: false }
    );
  }, [withMiddleEastMap]);

  return (
    <section ref={ref} className={`story-section ${sectionClass}`}>
      <div className="sticky-pane">
        <div className="stage">
          <div className="story-layout">
            <div className="story-card">
              <div className="story-text-panel">
                <div className="story-fixed-header">
                  {frames[0]?.overline ? <p className="overline" style={{ marginBottom: "0.7rem" }}>{frames[0].overline}</p> : null}
                  <h2 className="story-title">{frames[0]?.title}</h2>
                </div>
                {frames.map((frame, index) => {
                  const start = index * segment;
                  const end = start + segment;
                  const opacity = sequencedOpacity(progress, start, end, 0.04, 0.11);

                  return (
                    <div key={`${frame.title}-${index}`} className="story-text-block story-body-block" style={{ opacity, transform: `translateY(${(1 - opacity) * 10}px)` }}>
                      <p className="copy">{frame.body}</p>
                      {frame.note ? <p className="soft-note">{frame.note}</p> : null}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="story-visual-shell">
              <div className="story-visual">
                {withMiddleEastMap ? (() => {
                  const mapStart = (frames.length - 1) * segment;
                  const mapEnd = 1;
                  const mapOpacity = sequencedOpacity(progress, mapStart, mapEnd, 0.05, 0.04);
                  const artOpacity = 1 - mapOpacity;

                  return (
                    <>
                      <div className="story-art-wrap" style={{ opacity: artOpacity }}>
                        <img src={imageSrc} alt="" />
                      </div>
                      <div ref={plotRef} className="story-map-embed" style={{ opacity: mapOpacity }} />
                    </>
                  );
                })() : (
                  <div className="story-art-wrap">
                    <img src={imageSrc} alt="" />
                  </div>
                )}
              </div>
              <div className="story-artist">art: Emelia Mantz</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ClosingSection() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);

  return (
    <section ref={ref} className="story-section h-180">
      <div className="sticky-pane">
        <div className="stage">
          <Layer opacity={band(progress, 0.14, 0.96, 0.18)} y={lerp(26, 0, smoothstep(0.14, 0.34, progress))} style={{ left: "50%", transform: "translateX(-50%)" }}>
            <div className="thank-you">
              <h2 className="display-lg">THANK YOU.</h2>
            </div>
          </Layer>
        </div>
      </div>
    </section>
  );
}

function App() {
  return (
    <div className="story-shell">
      <HeroSection />
      <DefinitionSection />
      <QuestionSection />
      <GenderSection />
      <PyramidSection />
      <LaborTypeSection />
      <MapSection />
      <BorderSection />
      <StorySection imageSrc="images/roberto_drawing.png" frames={window.ROBERTO_STORY} sectionClass="h-320" />
      <StorySection imageSrc="images/rokaya_drawing.png" frames={window.ROKAYA_STORY} withMiddleEastMap={true} sectionClass="h-340" />
      <ClosingSection />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
