/**
 * Client-side image compression and lightweight EXIF GPS extractor.
 * Zero external dependencies so bundle stays minimal.
 */

export async function compressImage(file: File, maxDim = 1280, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

/**
 * Minimal JPEG EXIF GPS reader (returns { lat, lng } or null).
 */
export async function extractExifGps(file: File): Promise<{ lat: number; lng: number } | null> {
  try {
    const buffer = await file.slice(0, 128 * 1024).arrayBuffer();
    const view = new DataView(buffer);
    if (view.getUint16(0, false) !== 0xffd8) return null;

    let offset = 2;
    while (offset < view.byteLength - 4) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        if (view.getUint32(offset + 2, false) !== 0x45786966) return null;
        const tiffStart = offset + 8;
        const little = view.getUint16(tiffStart, false) === 0x4949;
        const ifdOffset = view.getUint32(tiffStart + 4, little);
        const entries = view.getUint16(tiffStart + ifdOffset, little);

        let gpsIfdOffset = null;
        for (let i = 0; i < entries; i++) {
          const entryOffset = tiffStart + ifdOffset + 2 + i * 12;
          if (entryOffset + 12 > view.byteLength) break;
          if (view.getUint16(entryOffset, little) === 0x8825) {
            gpsIfdOffset = view.getUint32(entryOffset + 8, little);
            break;
          }
        }
        if (!gpsIfdOffset) return null;

        const gpsEntries = view.getUint16(tiffStart + gpsIfdOffset, little);
        let latRef = "N";
        let lngRef = "E";
        let latVals: number[] | null = null;
        let lngVals: number[] | null = null;

        const readRational = (off: number) => {
          const num = view.getUint32(off, little);
          const den = view.getUint32(off + 4, little);
          return den ? num / den : 0;
        };

        for (let i = 0; i < gpsEntries; i++) {
          const eOff = tiffStart + gpsIfdOffset + 2 + i * 12;
          if (eOff + 12 > view.byteLength) break;
          const tag = view.getUint16(eOff, little);
          const valOff = tiffStart + view.getUint32(eOff + 8, little);
          if (tag === 1) latRef = String.fromCharCode(view.getUint8(eOff + 8));
          if (tag === 3) lngRef = String.fromCharCode(view.getUint8(eOff + 8));
          if (tag === 2 && valOff + 24 <= view.byteLength) {
            latVals = [readRational(valOff), readRational(valOff + 8), readRational(valOff + 16)];
          }
          if (tag === 4 && valOff + 24 <= view.byteLength) {
            lngVals = [readRational(valOff), readRational(valOff + 8), readRational(valOff + 16)];
          }
        }

        if (latVals && lngVals) {
          let lat = latVals[0] + latVals[1] / 60 + latVals[2] / 3600;
          let lng = lngVals[0] + lngVals[1] / 60 + lngVals[2] / 3600;
          if (latRef === "S") lat = -lat;
          if (lngRef === "W") lng = -lng;
          if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
            return { lat, lng };
          }
        }
        return null;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        offset += view.getUint16(offset, false);
      }
    }
  } catch {
    return null;
  }
  return null;
}
