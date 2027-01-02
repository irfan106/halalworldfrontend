const openPhoto = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const address = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(address);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(address);
      reject(new Error("photo"));
    };
    image.src = address;
  });

const draw = (image, longestSide, quality) => {
  const scale = Math.min(1, longestSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
};

// Smaller to send, and drawing it again leaves out where the photo was taken.
// With a limit, it gets smaller until its base64 text fits.
export const shrinkPhoto = async (file, { longestSide, quality = 0.85, maxLength = Infinity }) => {
  const image = await openPhoto(file);
  for (let size = longestSide; size > 400; size *= 0.8) {
    const photo = draw(image, size, quality);
    if (photo.length <= maxLength) return photo;
  }
  throw new Error("size");
};

export const toBase64 = (photo) => photo.split(",")[1];
