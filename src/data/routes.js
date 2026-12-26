// Main stops on intercity lines, in order. Two lines join where they share a
// stop, so a trip can change trains.
const STOPS = {
  jp: {
    Tokyo: [35.681, 139.767], "Shin-Yokohama": [35.507, 139.617], Odawara: [35.256, 139.155],
    Shizuoka: [34.972, 138.389], Hamamatsu: [34.704, 137.735], Nagoya: [35.171, 136.882],
    Kyoto: [34.985, 135.758], "Shin-Osaka": [34.733, 135.5], "Shin-Kobe": [34.707, 135.196],
    Himeji: [34.827, 134.691], Okayama: [34.666, 133.918], Hiroshima: [34.397, 132.475],
    Kokura: [33.887, 130.883], "Hakata (Fukuoka)": [33.59, 130.421], Kumamoto: [32.79, 130.689],
    "Kagoshima-Chuo": [31.584, 130.541], Omiya: [35.906, 139.624], Utsunomiya: [36.559, 139.898],
    Nikko: [36.747, 139.619], Fukushima: [37.754, 140.459], Sendai: [38.26, 140.882],
    Morioka: [39.701, 141.136], "Shin-Aomori": [40.827, 140.693],
    "Shin-Hakodate-Hokuto": [41.905, 140.649], Sapporo: [43.068, 141.351], Takasaki: [36.322, 139.013],
    Nagano: [36.643, 138.189], Toyama: [36.701, 137.213], Kanazawa: [36.578, 136.648],
    Tsuruga: [35.645, 136.076], Nara: [34.68, 135.819],
  },
  sk: {
    Seoul: [37.555, 126.971], Suwon: [37.266, 127.0], "Cheonan-Asan": [36.795, 127.104],
    Osong: [36.62, 127.327], Daejeon: [36.332, 127.434], Dongdaegu: [35.879, 128.628],
    Gyeongju: [35.798, 129.139], Ulsan: [35.551, 129.138], Busan: [35.115, 129.041],
    Jeonju: [35.85, 127.162], "Gwangju-Songjeong": [35.138, 126.791], Mokpo: [34.791, 126.387],
    Gangneung: [37.764, 128.9], "Incheon Airport": [37.447, 126.452],
  },
  cand: {
    Windsor: [42.325, -83.006], London: [42.982, -81.246], Hamilton: [43.253, -79.869],
    Toronto: [43.645, -79.381], Kingston: [44.257, -76.537], Ottawa: [45.416, -75.652],
    Montreal: [45.5, -73.566], "Quebec City": [46.817, -71.214], Calgary: [51.045, -114.057],
    "Red Deer": [52.27, -113.811], Edmonton: [53.546, -113.494], Banff: [51.182, -115.571],
  },
};

const LINES = {
  jp: [
    ["Tokyo", "Shin-Yokohama", "Odawara", "Shizuoka", "Hamamatsu", "Nagoya", "Kyoto", "Shin-Osaka", "Shin-Kobe",
      "Himeji", "Okayama", "Hiroshima", "Kokura", "Hakata (Fukuoka)", "Kumamoto", "Kagoshima-Chuo"],
    ["Tokyo", "Omiya", "Utsunomiya", "Fukushima", "Sendai", "Morioka", "Shin-Aomori", "Shin-Hakodate-Hokuto", "Sapporo"],
    ["Omiya", "Takasaki", "Nagano", "Toyama", "Kanazawa", "Tsuruga", "Kyoto"],
    ["Utsunomiya", "Nikko"],
    ["Kyoto", "Nara", "Shin-Osaka"],
  ],
  sk: [
    ["Incheon Airport", "Seoul", "Suwon", "Cheonan-Asan", "Osong", "Daejeon", "Dongdaegu", "Gyeongju", "Ulsan", "Busan"],
    ["Osong", "Jeonju"],
    ["Osong", "Gwangju-Songjeong", "Mokpo"],
    ["Seoul", "Gangneung"],
  ],
  cand: [
    ["Windsor", "London", "Hamilton", "Toronto", "Kingston", "Ottawa", "Montreal", "Quebec City"],
    ["Banff", "Calgary", "Red Deer", "Edmonton"],
  ],
};

// The trip to show before the visitor chooses one.
export const DEFAULT_TRIPS = {
  jp: ["Tokyo", "Kyoto"],
  sk: ["Seoul", "Busan"],
  cand: ["Toronto", "Montreal"],
};

export const stopNames = (country) => Object.keys(STOPS[country]).sort((a, b) => a.localeCompare(b));

export const stopCoords = (country, name) => {
  const [lat, lng] = STOPS[country][name];
  return { lat, lng };
};

// Fewest stops between two places, or an empty list if no line joins them.
export const findRoute = (country, from, to) => {
  if (!STOPS[country]?.[from] || !STOPS[country]?.[to]) return [];
  const next = {};
  LINES[country].forEach((line) =>
    line.forEach((stop, index) => {
      next[stop] = [...(next[stop] || []), line[index - 1], line[index + 1]].filter(Boolean);
    })
  );
  const paths = [[from]];
  const seen = new Set([from]);
  while (paths.length > 0) {
    const path = paths.shift();
    const last = path[path.length - 1];
    if (last === to) return path;
    next[last].forEach((stop) => {
      if (!seen.has(stop)) {
        seen.add(stop);
        paths.push([...path, stop]);
      }
    });
  }
  return [];
};
