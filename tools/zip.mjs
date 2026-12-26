// Un ZIP sencillo: los archivos van sin comprimir y con fecha fija, para que el mismo contenido dé siempre el mismo ZIP.
const TABLA = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = TABLA[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
/** archivos: [[nombre, Buffer]] */
export function hacerZip(archivos) {
  const cuerpo = []; const indice = []; let donde = 0;
  for (const [n, b] of archivos) {
    const nombre = Buffer.from(n); const h = Buffer.alloc(26); h.writeUInt16LE(20, 0); h.writeUInt16LE(0x0800, 2); h.writeUInt16LE(0x5A21, 8); h.writeUInt32LE(crc(b), 10); h.writeUInt32LE(b.length, 14); h.writeUInt32LE(b.length, 18); h.writeUInt16LE(nombre.length, 22);
    cuerpo.push(Buffer.from('PK\x03\x04'), h, nombre, b); const fin = Buffer.alloc(14); fin.writeUInt32LE(donde, 10); indice.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), h, fin, nombre); donde += 30 + nombre.length + b.length;
  }
  const i = Buffer.concat(indice); const f = Buffer.alloc(18); f.writeUInt16LE(archivos.length, 4); f.writeUInt16LE(archivos.length, 6); f.writeUInt32LE(i.length, 8); f.writeUInt32LE(donde, 12); return Buffer.concat([...cuerpo, i, Buffer.from('PK\x05\x06'), f]);
}
