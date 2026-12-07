// Small, unsigned Android-manifest ZIPs used only to test upload/metadata handling.
const u16 = value => { const buffer = Buffer.alloc(2); buffer.writeUInt16LE(value); return buffer; };
const u32 = value => { const buffer = Buffer.alloc(4); buffer.writeUInt32LE(value >>> 0); return buffer; };
const join = (...parts) => Buffer.concat(parts);
const crc32 = data => { let crc = 0xffffffff; for (const byte of data) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); } return (crc ^ 0xffffffff) >>> 0; };

export function apkFixture({ packageName = "com.studio.managedfixture", versionCode = 2, padding = 0 } = {}) {
  const strings = ["manifest", "package", "versionCode", "versionName", "uses-sdk", "minSdkVersion", "targetSdkVersion", "application", "label", "Managed Test App", packageName, `${versionCode}.0`];
  const index = value => strings.indexOf(value);
  const encoded = strings.map(value => { const bytes = Buffer.from(value); return join(Buffer.from([value.length, bytes.length]), bytes, Buffer.from([0])); });
  let stringData = Buffer.concat(encoded); stringData = join(stringData, Buffer.alloc((4 - stringData.length % 4) % 4));
  let offset = 0;
  const offsets = encoded.map(buffer => { const previous = offset; offset += buffer.length; return u32(previous); });
  const pool = join(u16(1), u16(28), u32(28 + strings.length * 4 + stringData.length), u32(strings.length), u32(0), u32(0x100), u32(28 + strings.length * 4), u32(0), ...offsets, stringData);
  const attribute = (name, value) => join(u32(0xffffffff), u32(index(name)), u32(typeof value === "string" ? index(value) : 0xffffffff), u16(8), Buffer.from([0, typeof value === "string" ? 3 : 16]), u32(typeof value === "string" ? index(value) : value));
  const start = (name, attributes = []) => join(u16(0x102), u16(16), u32(36 + attributes.length * 20), u32(1), u32(0xffffffff), u32(0xffffffff), u32(index(name)), u16(20), u16(20), u16(attributes.length), u16(0), u16(0), u16(0), ...attributes);
  const end = name => join(u16(0x103), u16(16), u32(24), u32(1), u32(0xffffffff), u32(0xffffffff), u32(index(name)));
  const chunks = join(pool, start("manifest", [attribute("package", packageName), attribute("versionCode", versionCode), attribute("versionName", `${versionCode}.0`)]), start("uses-sdk", [attribute("minSdkVersion", 24), attribute("targetSdkVersion", 36)]), end("uses-sdk"), start("application", [attribute("label", "Managed Test App")]), end("application"), end("manifest"));
  const manifest = join(u16(3), u16(8), u32(8 + chunks.length), chunks);
  const files = [{ name: "AndroidManifest.xml", data: manifest }, { name: "classes.dex", data: Buffer.from("dex\n035\0test fixture") }];
  if (padding) files.push({ name: "assets/padding.bin", data: Buffer.alloc(padding, 42) });
  const local = []; const central = []; let position = 0;
  for (const file of files) {
    const name = Buffer.from(file.name); const crc = crc32(file.data);
    const header = join(u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(file.data.length), u32(file.data.length), u16(name.length), u16(0), name, file.data);
    local.push(header);
    central.push(join(u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(file.data.length), u32(file.data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(position), name));
    position += header.length;
  }
  const directory = Buffer.concat(central);
  return join(...local, directory, u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(directory.length), u32(position), u16(0));
}
