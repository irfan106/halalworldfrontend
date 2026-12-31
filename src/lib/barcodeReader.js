// Android's Chrome reads barcodes by itself. iPhones and most computers don't,
// so they download a small reader (about 0.4 MB) the first time someone scans.
const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];

const hasOwnReader = async () => {
  try {
    const formats = await window.BarcodeDetector.getSupportedFormats();
    return FORMATS.every((format) => formats.includes(format));
  } catch {
    return false;
  }
};

export const createBarcodeReader = async () => {
  if (await hasOwnReader()) return new window.BarcodeDetector({ formats: FORMATS });
  const { BarcodeDetector, prepareZXingModule } = await import("barcode-detector/ponyfill");
  const file = new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href;
  await prepareZXingModule({ overrides: { locateFile: () => file }, fireImmediately: true });
  return new BarcodeDetector({ formats: FORMATS });
};
