import {
  LINES_FRAGMENT,
  LINES_VERTEX,
  POINTS_FRAGMENT,
  POINTS_VERTEX,
  STARS_FRAGMENT,
  STARS_VERTEX,
  WAVE_FRAGMENT,
  WAVE_VERTEX,
} from "./shaders";
import { createShape, type ShapeName } from "./shapes";
import { decode, project, skyMatrix, toUnit, type Vec3 } from "./sky";
import {
  CONSTELLATION_LINES,
  STAR_MAGNITUDES,
  STAR_POSITIONS,
} from "./sky-data";

interface Attribute {
  location: number;
  buffer: WebGLBuffer;
  size: number;
}

interface Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  locations: Record<string, number>;
  attributes: Record<string, Attribute>;
}

// Trecho da rolagem em que os pontos ficam parados. O dos projetos guarda várias formas.
interface Station {
  start: number;
  end: number;
}

interface Slot {
  element: HTMLElement;
  image: HTMLImageElement | null;
  shape: ShapeName;
  stage: HTMLElement;
  wheel: boolean;
  solid: number;
  positions?: WebGLBuffer;
  colors?: WebGLBuffer;
}

export interface AtlasOptions {
  points: HTMLCanvasElement;
  background: HTMLCanvasElement;
  reduced: boolean;
}

const WIDE = 768;
const MAX_DPR = 1.5;
// Tempo para os pontos desfazerem um projeto e montarem o vizinho, em ms.
const WHEEL_TIME = 1150;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function createProgram(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string
): Program {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? "program");
  const uniforms: Program["uniforms"] = {};
  const locations: Program["locations"] = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i)!;
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES); i++) {
    const { name } = gl.getActiveAttrib(program, i)!;
    locations[name] = gl.getAttribLocation(program, name);
  }
  return { program, uniforms, locations, attributes: {} };
}

function createBuffer(gl: WebGLRenderingContext, data: Float32Array) {
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
}

function setAttribute(program: Program, name: string, buffer: WebGLBuffer, size: number) {
  program.attributes[name] = { location: program.locations[name], buffer, size };
}

function bindProgram(gl: WebGLRenderingContext, program: Program) {
  gl.useProgram(program.program);
  for (const { location, buffer, size } of Object.values(program.attributes)) {
    if (location < 0) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }
}

const written = new WeakMap<HTMLElement | SVGElement, number>();
function setOpacity(element: HTMLElement | SVGElement | null, value: number) {
  if (!element) return;
  const rounded = Math.round(value * 1000) / 1000;
  if (written.get(element) === rounded) return;
  written.set(element, rounded);
  element.style.opacity = String(rounded);
}

export class Atlas {
  // Animados pela timeline da abertura.
  readonly intro = { flight: 1, sky: 1 };

  private readonly gl: WebGLRenderingContext;
  private readonly bg: WebGLRenderingContext;
  private readonly points: Program;
  private readonly lines: Program;
  private readonly wave: Program;
  private readonly stars: Program;
  private readonly nameBuffer: WebGLBuffer;

  private readonly small: boolean;
  private readonly total: number;
  private readonly starTotal: number;
  private readonly lineTotal: number;
  private readonly cleanups: (() => void)[] = [];

  private readonly title = document.querySelector<HTMLElement>("[data-atlas-name]");
  private readonly chart = document.querySelector<HTMLElement>("[data-atlas-chart]");
  private readonly about = document.querySelector<HTMLElement>("[data-atlas-about]");
  private readonly frame = document.querySelector<SVGElement>("[data-atlas-frame]");
  private readonly labels: { element: HTMLElement; vector: Vec3; shown: number }[];
  private slots: Slot[] = [];
  private shapesReady = false;

  private count: number;
  private maxDpr = MAX_DPR;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private dot = 2;
  private ink = [0, 0, 0];
  private accent = [0, 0, 0];
  private background: number[] = [1, 1, 1];
  private waves: [number[], number[]] = [[1, 1, 1], [1, 1, 1]];
  private dark = 0;

  private chartEnd = 1;
  private enterStart = 0;
  private enterEnd = 1;
  private stations: Station[] = [];

  private sky = { target: 0, value: 0 };
  private enter = { target: 0, value: 0 };
  private mix = { target: 0, value: 0 };
  // Nos projetos a troca é por tempo, não por rolagem: os pontos nunca param pela metade.
  private wheel = { from: 0, to: 0, value: 0, elapsed: 0, duration: 0 };
  private wheelPinned = false;
  private wheelAway = false;
  private wheelStation = -1;
  private hour = { target: 0, value: 0 };
  private tilt = { target: [0, 0], value: [0, 0] };
  private mouse = [-999, -999, 0];
  private mouseForce = 0;
  private spin = 0;
  private fly = 0;
  private flyScroll = 0;
  private last = 0;
  private lastMove = 0;
  private lastSky = 0;
  private hole = [0, 0, 1, 0];
  private frames: number[] = [];
  private lastQuality = 0;
  private dirty = true;
  private busy = false;

  constructor(private readonly options: AtlasOptions) {
    const contextOptions: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    };
    const gl = options.points.getContext("webgl", contextOptions);
    const bg = options.background.getContext("webgl", contextOptions);
    if (!gl || !bg) throw new Error("WebGL indisponível");
    this.gl = gl;
    this.bg = bg;

    this.small =
      window.innerWidth < WIDE || window.matchMedia("(pointer: coarse)").matches;
    this.total = this.small ? 3000 : 9000;
    this.starTotal = this.small ? 520 : 1700;
    this.count = this.total;

    this.points = createProgram(gl, POINTS_VERTEX, POINTS_FRAGMENT);
    this.lines = createProgram(gl, LINES_VERTEX, LINES_FRAGMENT);
    this.wave = createProgram(bg, WAVE_VERTEX, WAVE_FRAGMENT);
    this.stars = createProgram(bg, STARS_VERTEX, STARS_FRAGMENT);
    for (const context of [gl, bg]) {
      context.enable(context.BLEND);
      context.blendFunc(context.ONE, context.ONE_MINUS_SRC_ALPHA);
    }

    this.nameBuffer = createBuffer(gl, new Float32Array(this.total * 2));
    setAttribute(this.points, "aName", this.nameBuffer, 2);
    this.buildCatalog();
    this.lineTotal = this.buildLines();
    this.buildBackground();

    this.labels = Array.from(
      document.querySelectorAll<HTMLElement>("[data-atlas-label]")
    ).map((element) => {
      const [ra, dec] = element.dataset.atlasLabel!.split(",").map(Number);
      return { element, vector: toUnit(ra, dec), shown: 0 };
    });

    this.readColors();
    this.collectSlots();
    this.measure();
    this.sampleName();
    this.listen();
    this.onScroll();
    this.settle();
  }

  get scrolledPastHero() {
    return window.scrollY > this.height * 0.3;
  }

  setHour(hours: number) {
    this.hour.target = hours;
    this.dirty = true;
  }

  // Relê os tokens do CSS. O desenho sai na hora, para entrar na foto da troca de tema.
  private refreshColors() {
    this.readColors();
    this.draw(performance.now(), 1);
    this.dirty = true;
  }

  setWheel(index: number) {
    const { wheel } = this;
    if (index === wheel.to) return;
    const distance = Math.abs(index - wheel.value);
    Object.assign(wheel, {
      from: wheel.value,
      to: index,
      elapsed: 0,
      duration: WHEEL_TIME * (0.7 + 0.3 * distance) * (this.wheelPinned ? 1 : 0.35),
    });
    if (this.options.reduced) wheel.value = index;
    this.dirty = true;
  }

  setReduced(reduced: boolean) {
    this.options.reduced = reduced;
    if (reduced) {
      this.tilt = { target: [0, 0], value: [0, 0] };
      this.mouse[2] = this.mouseForce = 0;
    }
    this.onScroll();
  }

  wake() {
    this.dirty = true;
  }

  // As formas das seções ficam para depois da abertura, para ela não engasgar.
  async loadShapes() {
    const { gl } = this;
    for (const slot of this.slots) {
      let image: HTMLImageElement | undefined;
      if (slot.image) {
        image = new Image();
        image.src = slot.image.currentSrc || slot.image.src;
        await image.decode().catch(() => (image = undefined));
      }
      const data = createShape(slot.shape, this.total, image);
      slot.positions = createBuffer(gl, data.positions);
      slot.colors = createBuffer(gl, data.colors);
      await new Promise((resolve) => setTimeout(resolve));
    }
    this.shapesReady = this.slots.length > 0;
    this.dirty = true;
  }

  // Chamado pelo ticker do GSAP, depois do Lenis.
  tick(now: number) {
    const elapsed = this.last ? now - this.last : 16;
    const dt = Math.min(50, elapsed);
    this.last = now;

    const ease = this.options.reduced ? 1 : 1 - Math.exp(-dt / 70);
    for (const track of [this.sky, this.enter, this.mix, this.hour])
      track.value += (track.target - track.value) * ease;
    this.mouse[2] += (this.mouseForce - this.mouse[2]) * ease;
    this.mouseForce *= Math.exp(-dt / 500);
    for (const axis of [0, 1])
      this.tilt.value[axis] +=
        (this.tilt.target[axis] - this.tilt.value[axis]) * ease * 0.5;

    const { wheel } = this;
    const turning = wheel.value !== wheel.to;
    if (turning) {
      wheel.elapsed += dt;
      const t = this.options.reduced || this.wheelAway ? 1 : clamp(wheel.elapsed / wheel.duration);
      wheel.value = t === 1 ? wheel.to : wheel.from + (wheel.to - wheel.from) * smooth(t);
    }

    const moving =
      turning ||
      this.dirty ||
      this.intro.flight < 1 ||
      this.intro.sky < 1 ||
      [this.sky, this.enter, this.mix, this.hour].some(
        (track) => Math.abs(track.target - track.value) > 0.0005
      ) ||
      this.mouse[2] > 0.01;
    this.dirty = false;
    if (moving) this.lastMove = now;
    else this.settle();

    const calm = now - this.lastMove;
    const rest = this.enter.value > 0.5 ? 9000 : 4000;
    const ambient = this.options.reduced ? 0 : clamp((rest - calm) / 1800);
    this.spin += (dt / 1000) * ambient;

    const active =
      moving ||
      calm < 200 ||
      (!this.options.reduced &&
        (this.dark === 1 || this.enter.value > 0.5) &&
        calm < rest);
    if (active) {
      if (this.busy) this.watchQuality(now, elapsed);
      this.draw(now, ambient);
    } else if (!this.options.reduced && now - this.lastSky > (this.small ? 31 : 14)) {
      this.drawBackground(now);
    }
    this.busy = active;
  }

  destroy() {
    this.cleanups.forEach((cleanup) => cleanup());
    setOpacity(this.title, 1);
  }

  private settle() {
    for (const track of [this.sky, this.enter, this.mix, this.hour])
      track.value = track.target;
  }

  private buildCatalog() {
    const { gl, total, small } = this;
    const positions = new Int16Array(decode(STAR_POSITIONS));
    const magnitudes = new Uint8Array(decode(STAR_MAGNITUDES));
    const cataloged = Math.min(small ? 1000 : 2900, magnitudes.length);
    const scatter = new Float32Array(total * 2);
    const equatorial = new Float32Array(total * 3);
    const info = new Float32Array(total * 3);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

    for (let i = 0; i < total; i++) {
      scatter[i * 2] = Math.random() * 1.1 - 0.05;
      scatter[i * 2 + 1] = Math.random() * 1.1 - 0.05;
      info[i * 3 + 1] = Math.random();
      if (i < cataloged) {
        const magnitude = magnitudes[i] / 20 - 2;
        equatorial.set(
          toUnit(positions[i * 2] / 100, positions[i * 2 + 1] / 100),
          i * 3
        );
        info[i * 3] = Math.max(
          small ? 1.2 : 1.3,
          (small ? 5.6 : 7.6) * Math.pow(0.74, magnitude + 0.6)
        );
        continue;
      }
      // Poeira ao longo do plano galáctico: desenha a Via Láctea (matriz galáctica para J2000).
      const l = ((Math.random() < 0.4 ? gauss() * 70 : Math.random() * 360) * Math.PI) / 180;
      const b = (gauss() * (9 + 7 * Math.max(0, Math.cos(l))) * Math.PI) / 180;
      const x = Math.cos(b) * Math.cos(l);
      const y = Math.cos(b) * Math.sin(l);
      const z = Math.sin(b);
      equatorial.set(
        [
          -0.05488 * x + 0.49411 * y - 0.86767 * z,
          -0.87344 * x - 0.44483 * y - 0.19808 * z,
          -0.48384 * x + 0.74698 * y + 0.45598 * z,
        ],
        i * 3
      );
      info[i * 3] = 0.8 + Math.random() * 0.9;
      info[i * 3 + 2] = 1;
    }
    setAttribute(this.points, "aScatter", createBuffer(gl, scatter), 2);
    setAttribute(this.points, "aEq", createBuffer(gl, equatorial), 3);
    setAttribute(this.points, "aInf", createBuffer(gl, info), 3);
  }

  private buildLines() {
    const degrees = new Int16Array(decode(CONSTELLATION_LINES));
    const vertices = degrees.length / 2;
    const equatorial = new Float32Array(vertices * 3);
    const progress = new Float32Array(vertices * 2);
    for (let i = 0; i < vertices; i++) {
      equatorial.set(toUnit(degrees[i * 2] / 100, degrees[i * 2 + 1] / 100), i * 3);
      progress[i * 2] = i % 2;
      progress[i * 2 + 1] = ((i >> 1) * 0.6180339) % 1;
    }
    setAttribute(this.lines, "aEq", createBuffer(this.gl, equatorial), 3);
    setAttribute(this.lines, "aT", createBuffer(this.gl, progress), 2);
    return vertices;
  }

  private buildBackground() {
    const { bg, starTotal } = this;
    const triangle = new Float32Array([-1, -1, 3, -1, -1, 3]);
    setAttribute(this.wave, "a", createBuffer(bg, triangle), 2);
    const position = new Float32Array(starTotal * 4).map(Math.random);
    const twinkle = new Float32Array(starTotal * 2).map(Math.random);
    setAttribute(this.stars, "a", createBuffer(bg, position), 4);
    setAttribute(this.stars, "b", createBuffer(bg, twinkle), 2);
  }

  private readColors() {
    const style = getComputedStyle(document.documentElement);
    const read = (token: string) => {
      const value = style.getPropertyValue(token).trim();
      return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
    };
    this.ink = read("--color-text");
    this.accent = read("--color-accent");
    this.background = read("--color-background");
    this.waves = [read("--color-wave-1"), read("--color-wave-2")];
    this.dark = document.documentElement.classList.contains("dark") ? 1 : 0;
  }

  private collectSlots() {
    this.slots = Array.from(
      document.querySelectorAll<HTMLElement>("[data-atlas-slot]")
    )
      .filter((element) => element.offsetWidth > 0)
      .map((element) => ({
        element,
        image: element.querySelector("img"),
        shape: element.dataset.atlasSlot as ShapeName,
        stage: element.closest<HTMLElement>("[data-atlas-stage], [data-atlas-wheel]") ?? element,
        wheel: element.closest("[data-atlas-wheel]") !== null,
        solid: 0,
      }));
    const index = Number(
      document.querySelector<HTMLElement>("[data-atlas-wheel]")?.dataset.atlasWheel ?? 0
    );
    this.wheel.from = this.wheel.to = this.wheel.value = index;
  }

  // Em que trecho da rolagem cada forma fica parada; entre um trecho e outro os pontos viajam.
  private measure() {
    const { points, background } = this.options;
    this.width = points.clientWidth;
    this.height = points.clientHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    for (const [canvas, context] of [
      [points, this.gl],
      [background, this.bg],
    ] as const) {
      canvas.width = Math.round(this.width * this.dpr);
      canvas.height = Math.round(this.height * this.dpr);
      context.viewport(0, 0, canvas.width, canvas.height);
    }

    const scroll = window.scrollY;
    const h = this.height;
    const wide = window.innerWidth >= WIDE;
    if (this.chart && this.about) {
      const chart = this.chart.getBoundingClientRect();
      const top = this.about.getBoundingClientRect().top + scroll;
      this.chartEnd = wide
        ? top
        : Math.max(1, chart.top + scroll - Math.max(80, (h - chart.height) / 2));
      this.enterStart = wide
        ? top + this.about.offsetHeight - h * 1.12
        : chart.bottom + scroll - h * 0.35;
    }
    const stations = new Map<HTMLElement, Station>();
    for (const { element, stage, wheel } of this.slots) {
      if (stations.has(stage)) continue;
      const top = stage.getBoundingClientRect().top + scroll;
      if (wheel) {
        stations.set(stage, { start: top - h * 0.02, end: top + stage.offsetHeight - h });
      } else if (wide) {
        stations.set(stage, {
          start: top - h * 0.02,
          end: top + Math.max(h * 0.24, stage.offsetHeight - h * 1.26),
        });
      } else {
        const box = element.getBoundingClientRect();
        const center = box.top + box.height / 2 + scroll - h * 0.42;
        stations.set(stage, { start: center - h * 0.16, end: center + h * 0.3 });
      }
    }
    this.stations = [...stations.values()];
    this.wheelStation = [...stations.keys()].findIndex((stage) => "atlasWheel" in stage.dataset);
    if (this.stations.length) {
      this.enterEnd = this.stations[0].start;
      this.enterStart = Math.max(this.enterStart, this.enterEnd - h * 1.5);
    }
    this.dirty = true;
  }

  // Amostra pontos dentro das letras do título, onde o navegador as desenhou.
  private sampleName() {
    const { title, total, gl } = this;
    if (!title) return;
    const box = title.getBoundingClientRect();
    if (!box.width) return;
    const style = getComputedStyle(title);
    const pad = 20;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(box.width + pad * 2);
    canvas.height = Math.ceil(box.height + pad * 2);
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = context.measureText("C");
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      for (let i = 0; i < node.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const letter = range.getBoundingClientRect();
        context.fillText(
          node.data[i],
          letter.left - box.left + pad,
          letter.top - box.top + pad + (letter.height - ascent - descent) / 2 + ascent
        );
      }
    }
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let area = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 128) area++;
    const step = Math.max(1, Math.sqrt(area / total));
    const found: [number, number][] = [];
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const px = x + (Math.random() - 0.5) * step * 0.8;
        const py = y + (Math.random() - 0.5) * step * 0.8;
        const i = (Math.floor(py) * canvas.width + Math.floor(px)) * 4 + 3;
        if (pixels[i] > 128)
          found.push([px - pad + box.left, py - pad + box.top + window.scrollY]);
      }
    }
    for (let i = found.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [found[i], found[j]] = [found[j], found[i]];
    }
    const data = new Float32Array(total * 2);
    for (let i = 0; i < total && found.length; i++)
      data.set(found[i % found.length], i * 2);
    this.dot = clamp(step * 0.92, 1.3, 3.4);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.nameBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  private listen() {
    const on = <K extends keyof WindowEventMap>(
      type: K,
      handler: (event: WindowEventMap[K]) => void
    ) => {
      window.addEventListener(type, handler, { passive: true });
      this.cleanups.push(() => window.removeEventListener(type, handler));
    };
    on("scroll", () => this.onScroll());
    on("pointermove", (event) => {
      if (event.pointerType !== "mouse" || this.options.reduced) return;
      this.tilt.target = [
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      ];
      this.mouse[0] = event.clientX;
      this.mouse[1] = event.clientY;
      this.mouseForce = 1;
    });

    let timer = 0;
    let titleSpot = "";
    const relayout = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        this.measure();
        const box = this.title?.getBoundingClientRect();
        const spot = box
          ? [box.left, box.top + window.scrollY, box.width].map(Math.round).join()
          : "";
        if (spot !== titleSpot) this.sampleName();
        titleSpot = spot;
        this.onScroll();
      }, 120);
    };
    const observer = new ResizeObserver(relayout);
    observer.observe(document.body);
    on("resize", relayout);

    const theme = new MutationObserver(() => this.refreshColors());
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    this.cleanups.push(() => {
      window.clearTimeout(timer);
      observer.disconnect();
      theme.disconnect();
    });
  }

  private onScroll() {
    const y = window.scrollY;
    const h = this.height;
    const snap = (value: number) =>
      this.options.reduced ? Math.round(value) : value;
    this.sky.target = snap(clamp((y - h * 0.04) / (this.chartEnd - h * 0.04)));
    this.enter.target = snap(
      clamp((y - this.enterStart) / (this.enterEnd - this.enterStart))
    );
    let mix = 0;
    for (let i = 0; i < this.stations.length - 1; i++) {
      const to = this.stations[i + 1].start;
      const from = Math.max(this.stations[i].end, to - h * 1.4);
      mix += clamp((y - from) / (to - from));
    }
    const pinned = this.stations[this.wheelStation];
    this.wheelPinned = !!pinned && y >= pinned.start - h * 0.5 && y <= pinned.end + h * 0.2;
    this.wheelAway = !pinned || y < pinned.start - h || y > pinned.end + h;
    this.mix.target = snap(mix);
    this.dirty = true;
  }

  // Se o aparelho engasgar, baixa a resolução e depois a quantidade de pontos.
  private watchQuality(now: number, elapsed: number) {
    this.frames.push(elapsed);
    if (this.frames.length < 60) return;
    const average = this.frames.reduce((a, b) => a + b) / this.frames.length;
    this.frames = [];
    if (average < 24 || now - this.lastQuality < 1500) return;
    this.lastQuality = now;
    if (this.maxDpr > 1) {
      this.maxDpr = 1;
      this.measure();
    } else if (this.count > this.total * 0.5) {
      this.count = Math.floor(this.total * 0.5);
    }
  }

  private draw(now: number, ambient: number) {
    const { gl, slots } = this;
    const sky = this.sky.value;
    const enter = this.shapesReady ? this.enter.value : 0;
    // Depois da roda, os índices pulam as formas que ela guarda.
    const mix = this.mix.value + this.wheel.value;
    const chart = this.chart?.getBoundingClientRect();
    const radius = chart ? (chart.width / 224) * 100 : 1;
    const matrix = skyMatrix(Date.now() + (this.hour.value - (1 - sky) * 3) * 36e5);
    const frame = smooth(clamp((sky - 0.72) / 0.28)) * (1 - clamp(enter * 5));
    const solid =
      smooth(clamp((this.intro.flight - 0.92) / 0.08)) * (1 - clamp(sky * 9));

    const from = Math.min(slots.length - 1, Math.floor(mix));
    const to = Math.min(slots.length - 1, from + 1);
    const boxes = this.shapesReady
      ? [from, to].map((i) => slots[i].element.getBoundingClientRect())
      : [];

    setOpacity(this.title, solid);
    setOpacity(this.frame, frame);
    if (chart) this.placeLabels(matrix, chart, radius, frame);
    slots.forEach((slot, i) => {
      if (!slot.image) return;
      slot.solid =
        smooth(clamp(1.25 - Math.abs(mix - i) * 9)) *
        smooth(clamp((enter - 0.86) / 0.14));
      setOpacity(slot.image, slot.solid);
    });

    if (chart)
      this.hole = [
        chart.left + chart.width / 2,
        chart.top + chart.height / 2,
        radius * 1.04,
        frame,
      ];
    this.drawBackground(now);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const center = [this.hole[0], this.hole[1], radius];
    if (frame > 0) {
      bindProgram(gl, this.lines);
      const u = this.lines.uniforms;
      gl.uniform2f(u.uRes, this.width, this.height);
      gl.uniformMatrix3fv(u.uSky, false, matrix);
      gl.uniform3fv(u.uChart, center);
      gl.uniform1f(u.uDark, this.dark);
      gl.uniform3fv(u.uAcc, this.accent);
      gl.uniform1f(u.uDraw, frame);
      gl.drawArrays(gl.LINES, 0, this.lineTotal);
    }

    const a = slots[from];
    const b = slots[to];
    if (this.shapesReady) {
      setAttribute(this.points, "aA", a.positions!, 4);
      setAttribute(this.points, "aB", b.positions!, 4);
      setAttribute(this.points, "aCA", a.colors!, 4);
      setAttribute(this.points, "aCB", b.colors!, 4);
    }
    bindProgram(gl, this.points);
    const u = this.points.uniforms;
    const stage = (index: number, slot?: Slot) => {
      const box = boxes[index];
      return box && slot
        ? [box.left + box.width / 2, box.top + box.height / 2, box.width / 2, slot.solid]
        : [0, 0, 1, 0];
    };
    gl.uniform2f(u.uRes, this.width, this.height);
    gl.uniformMatrix3fv(u.uSky, false, matrix);
    gl.uniform3fv(u.uChart, center);
    gl.uniform1f(u.uDark, this.dark);
    gl.uniform1f(u.uGlow, this.dark);
    gl.uniform3fv(u.uInk, this.ink);
    gl.uniform3fv(u.uAcc, this.accent);
    gl.uniform1f(u.uFlight, this.intro.flight);
    gl.uniform1f(u.uP, sky);
    gl.uniform1f(u.uIn, enter);
    gl.uniform1f(u.uMix, mix - from);
    gl.uniform1f(u.uScroll, window.scrollY);
    gl.uniform1f(u.uDpr, this.dpr);
    gl.uniform1f(u.uTime, now / 1000);
    gl.uniform1f(u.uSpin, this.spin);
    gl.uniform1f(u.uAmb, ambient);
    gl.uniform1f(u.uDot, this.dot);
    gl.uniform1f(u.uSize, 0.0118 * Math.sqrt(9000 / this.total));
    gl.uniform1f(u.uName, 1 - solid * solid);
    gl.uniform2fv(u.uTilt, this.tilt.value);
    gl.uniform3fv(u.uMouse, this.mouse);
    gl.uniform4fv(u.uStA, stage(0, a));
    gl.uniform4fv(u.uStB, stage(1, b));
    gl.drawArrays(gl.POINTS, 0, this.count);
  }

  private placeLabels(matrix: number[], chart: DOMRect, radius: number, frame: number) {
    for (const label of this.labels) {
      const [x, y, up] = project(matrix, label.vector);
      const shown = up > 0 && Math.hypot(x, y) < 0.9 ? frame : 0;
      if (!shown && !label.shown) continue;
      label.shown = shown;
      label.element.style.opacity = String(shown);
      label.element.style.transform = `translate(${chart.width / 2 + x * radius}px, ${
        chart.height / 2 + y * radius
      }px) translate(-50%, -50%)`;
    }
  }

  // Viaja sozinho, devagar; rolar a página acelera, e voltar inverte.
  private drawBackground(now: number) {
    const { bg } = this;
    const scroll = window.scrollY;
    if (!this.options.reduced) {
      this.fly +=
        clamp((now - this.lastSky) / 1000, 0, 0.1) * (0.026 + (1 - this.intro.flight) * 0.12) +
        clamp(scroll - this.flyScroll, -160, 160) * 0.00016;
    }
    this.lastSky = now;
    this.flyScroll = scroll;
    const time = this.options.reduced ? 0 : now / 1000;

    bindProgram(bg, this.wave);
    const w = this.wave.uniforms;
    bg.uniform2f(w.uRes, this.width, this.height);
    bg.uniform1f(w.uT, time);
    bg.uniform1f(w.uY, scroll / this.height);
    bg.uniform1f(w.uDark, this.dark);
    bg.uniform1f(w.uDpr, this.dpr);
    bg.uniform1f(w.uReveal, this.intro.sky);
    bg.uniform3fv(w.uBg, this.background);
    bg.uniform3fv(w.uW1, this.waves[0]);
    bg.uniform3fv(w.uW2, this.waves[1]);
    bg.drawArrays(bg.TRIANGLES, 0, 3);

    bindProgram(bg, this.stars);
    const s = this.stars.uniforms;
    bg.uniform2f(s.uRes, this.width, this.height);
    bg.uniform2fv(s.uTilt, this.tilt.value);
    bg.uniform4fv(s.uHole, this.hole);
    bg.uniform1f(s.uFly, this.fly % 1);
    bg.uniform1f(s.uT, time);
    bg.uniform1f(s.uDpr, this.dpr);
    bg.uniform1f(s.uDark, this.dark);
    bg.uniform1f(s.uReveal, this.intro.sky);
    bg.uniform3fv(s.uA, this.ink);
    bg.uniform3fv(s.uB, this.accent);
    bg.drawArrays(bg.POINTS, 0, this.starTotal);
  }
}
