// Chạy web trên máy: npm run dev
// - Nếu file .env đã có DATABASE_URL (ví dụ Neon) → dùng database đó.
// - Nếu chưa có → tự bật một PostgreSQL nhỏ ngay trong thư mục .localdb (không cần cài gì),
//   tạo bảng, nạp dữ liệu mẫu và tài khoản dùng thử.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import net from "node:net";

const portOpen = (port) => new Promise((ok) => {
  const sock = net.connect(port, "127.0.0.1");
  sock.once("connect", () => { sock.destroy(); ok(true); });
  sock.once("error", () => ok(false));
});

const root = process.cwd();
const isWin = process.platform === "win32";

function readEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

const fileEnv = { ...readEnvFile(path.join(root, ".env")), ...readEnvFile(path.join(root, ".env.local")) };
const env = { ...process.env };
// bỏ qua giá trị trống hoặc giá trị mẫu chưa sửa trong .env.example
const real = (v) => Boolean(v) && !/USER:PASSWORD|ep-xxxx|thay-bang/.test(v);
const has = (k) => real(env[k]) || real(fileEnv[k]);

// Gọi thẳng các công cụ trong node_modules của dự án (không qua npx, tránh dùng nhầm phiên bản khác)
const BIN = {
  prisma: path.join(root, "node_modules", "prisma", "build", "index.js"),
  next: path.join(root, "node_modules", "next", "dist", "bin", "next"),
};

function run(tool, args, extraEnv) {
  const r = spawnSync(process.execPath, [BIN[tool], ...args], { stdio: "inherit", env: { ...env, ...extraEnv } });
  if (r.status !== 0) throw new Error(`Lệnh lỗi: ${tool} ${args.join(" ")}`);
}

/** Kiểm tra đã chạy npm install đầy đủ, đúng phiên bản (cố định ở đây, không đọc từ package.json
 *  vì "npm audit fix --force" có thể tự sửa package.json sang bản không chạy được) */
const REQUIRED = { next: "16.5.2", "next-auth": "5.0.0-beta.32", "@prisma/client": "6.19.3", prisma: "6.19.3" };
function checkInstall() {
  const bad = [];
  for (const [name, w] of Object.entries(REQUIRED)) {
    const f = path.join(root, "node_modules", ...name.split("/"), "package.json");
    if (!fs.existsSync(f)) { bad.push(`${name} (chưa cài)`); continue; }
    const v = JSON.parse(fs.readFileSync(f, "utf8")).version;
    if (v !== w) bad.push(`${name} ${v} (cần ${w})`);
  }
  if (bad.length) {
    console.error("\n✖ Thư viện chưa cài đủ hoặc sai phiên bản: " + bad.join(", "));
    console.error("  Thường do đã chạy \"npm audit fix --force\" hoặc file package.json bị sửa.");
    console.error("  Cách sửa: giải nén lại bản gốc vào thư mục mới, chỉ chạy  npm install  rồi  npm run dev");
    console.error("  (KHÔNG chạy npm audit fix).\n");
    process.exit(1);
  }
  // phiên bản thư viện thay đổi so với lần chạy trước → xóa bộ nhớ đệm .next để tránh lỗi cũ
  const stamp = path.join(root, ".next", "hi-english-stamp.txt");
  const sig = ["next", "next-auth", "@prisma/client"].map((n) => n + "@" + JSON.parse(fs.readFileSync(path.join(root, "node_modules", ...n.split("/"), "package.json"), "utf8")).version).join(",");
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== sig) {
    fs.rmSync(path.join(root, ".next"), { recursive: true, force: true });
    fs.mkdirSync(path.join(root, ".next"), { recursive: true });
    fs.writeFileSync(stamp, sig);
  }
}

let pg = null;

const LOCAL_URL = "postgresql://postgres:postgres@localhost:5433/hienglish";

function makePg(dir) {
  return new (globalThis.__EP)({
    databaseDir: dir, user: "postgres", password: "postgres", port: 5433, persistent: true,
    // bắt buộc UTF8 để lưu được tiếng Việt (Windows mặc định là WIN1252)
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    onLog: () => {}, onError: () => {},
  });
}

async function bootPg(dir) {
  const fresh = !fs.existsSync(path.join(dir, "PG_VERSION"));
  pg = makePg(dir);
  if (fresh) {
    console.log("▶ Lần đầu chạy: đang tạo database trên máy (khoảng 10 giây)...");
    await pg.initialise();
  }
  if (!fresh && (await portOpen(5433))) {
    console.log("▶ Database của lần chạy trước vẫn đang bật, dùng tiếp.");
  } else {
    try {
      await pg.start();
    } catch {
      fs.rmSync(path.join(dir, "postmaster.pid"), { force: true });
      await pg.start();
    }
  }
  // kiểm tra bảng mã; tạo database "hienglish" nếu chưa có
  const client = pg.getPgClient();
  await client.connect();
  const enc = (await client.query("SHOW server_encoding")).rows[0].server_encoding;
  const exists = (await client.query("SELECT 1 FROM pg_database WHERE datname = 'hienglish'")).rowCount > 0;
  let dbEnc = null;
  if (exists) dbEnc = (await client.query("SELECT pg_encoding_to_char(encoding) AS e FROM pg_database WHERE datname = 'hienglish'")).rows[0].e;
  if (!exists) await client.query("CREATE DATABASE hienglish ENCODING 'UTF8' TEMPLATE template0");
  await client.end();
  return { enc, dbEnc };
}

async function startLocalDb() {
  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  globalThis.__EP = EmbeddedPostgres;
  const dir = path.join(root, ".localdb");
  let { enc, dbEnc } = await bootPg(dir);
  if (enc !== "UTF8" || (dbEnc && dbEnc !== "UTF8")) {
    // database cũ tạo sai bảng mã (WIN1252) → xóa và tạo lại
    console.log(`▶ Database cũ dùng bảng mã ${dbEnc || enc}, không lưu được tiếng Việt → đang tạo lại...`);
    await pg.stop().catch(() => {});
    await new Promise((r) => setTimeout(r, 1500));
    fs.rmSync(dir, { recursive: true, force: true });
    await bootPg(dir);
  }
  env.DATABASE_URL = LOCAL_URL;
  env.DIRECT_URL = LOCAL_URL;
  env.LOCAL_DEMO = "1";
  console.log("▶ Đang cập nhật bảng dữ liệu...");
  run("prisma", ["generate"]);
  run("prisma", ["db", "push", "--skip-generate"]);
  run("prisma", ["db", "seed"]);
}

async function main() {
  checkInstall();
  if (!has("DATABASE_URL")) {
    if (fileEnv.DATABASE_URL) console.log("▶ DATABASE_URL trong .env chưa điền đúng → dùng database chạy thử trên máy");
    await startLocalDb();
  } else {
    console.log("▶ Dùng database trong file .env");
    if (!has("DIRECT_URL")) env.DIRECT_URL = env.DATABASE_URL || fileEnv.DATABASE_URL;
  }
  if (!has("AUTH_SECRET")) env.AUTH_SECRET = "local-dev-secret-chi-dung-tren-may-hi-english-2026";
  env.AUTH_TRUST_HOST = "true";

  console.log("\n✔ Mở http://localhost:3000");
  if (env.LOCAL_DEMO) {
    console.log("  Tài khoản dùng thử:");
    console.log("  • Admin:    phanhnguyen342@gmail.com / admin");
    console.log("  • Học sinh: hocsinh@hienglish.local / 123");
    console.log("  • Người dùng thường: user@hienglish.local / 123\n");
  }
  const next = spawn(process.execPath, [BIN.next, "dev"], { stdio: "inherit", env });
  const stop = async () => {
    next.kill();
    if (pg) await pg.stop().catch(() => {});
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  next.on("exit", stop);
}

main().catch(async (e) => {
  console.error("\n✖", e.message || e);
  if (pg) await pg.stop().catch(() => {});
  process.exit(1);
});
