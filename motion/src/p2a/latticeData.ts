// P2-010a (14 Dec, D5 "A then B"): the machine's lattice grows out of the data centres along the real infrastructure of the
// visible hemisphere (camera over 38 N 62-68 E, so Europe, Africa's north and east, the Middle East, Russia, India, China and
// Japan). No random lines: every route below runs between real places, as polylines of hops (lat, lon) joined by great circles.
//  - DATA CENTRES: the Epoch AI GPU-clusters sites with published coordinates that face the camera (motion/src/p2b/clusters.json,
//    CC BY 4.0, deduplicated to 0.5 deg), plus China's eight national computing hubs of the "East Data, West Computing" programme
//    (NDRC, 2022), because Epoch lists China's clusters at the country centroid only.
//  - UNDERSEA CABLES: the main Europe-Asia corridor (SEA-ME-WE / AAE-1 / PEACE landings: Marseille, Catania, Alexandria-Suez,
//    Jeddah, Djibouti, Fujairah, Mumbai, Colombo, Singapore, Hong Kong, Shanghai, Chikura), Djibouti-Mombasa (2Africa / EASSy),
//    Poti-Varna (Black Sea), the North Sea and Baltic links, Busan-Kitakyushu. Hops are real landing stations; offshore
//    waypoints keep the great circles at sea (approximate routes, not surveyed cable paths).
//  - SHIPPING LANES: Asia-Europe via Malacca, Dondra Head, Bab-el-Mandeb, Suez, Gibraltar, Ushant, Dover to Rotterdam and
//    Hamburg; the Gulf crude lane through Hormuz; Busan-Taiwan Strait.
//  - POWER: real long-distance corridors: China's UHV DC lines (Changji-Guquan, Hami-Zhengzhou, Jiuquan-Xiangtan,
//    Xiangjiaba-Fengxian, Jinping-Sunan, Ximeng-Taizhou, Zhalute-Qingzhou, Chuxiong-Guangzhou), India's HVDC (Champa-
//    Kurukshetra, Raigarh-Pugalur, Biswanath Chariali-Agra, Mundra-Mohindergarh), Ekibastuz-Kokshetau (1,150 kV) and
//    Ekibastuz-Almaty, Russia's Moscow-Siberia backbone (approximated through its main substations' cities), NordLink, and the
//    European, Turkish-Iranian, Saudi and Nile trunk corridors through their main cities (approximate).
//  - ORBITS: low-Earth-orbit tracks at ~570 km with the real shells' inclinations (53 deg, 43 deg, 70 deg, 97.6 deg sun-synchronous).
import clusters from '../p2b/clusters.json';

export type LL = [number, number];
const CENTROIDS: Record<string, LL> = {China: [35.49, 101.9], 'United States of Ame': [39.38, -97.92], Japan: [36.39, 138.59], Russia: [61.99, 96.67]};
const gc = (a: LL, b: LL) => { const r = Math.PI / 180, [la1, lo1, la2, lo2] = [a[0] * r, a[1] * r, b[0] * r, b[1] * r];
  return Math.acos(Math.min(1, Math.sin(la1) * Math.sin(la2) + Math.cos(la1) * Math.cos(la2) * Math.cos(lo1 - lo2))) / r; };
const VIEW: LL = [38, 65];
const epoch = (() => {
  const seen = new Set<string>(), out: LL[] = [];
  for (const [la, lo, , c] of clusters as [number, number, number, string][]) {
    const cen = CENTROIDS[c]; if (cen && cen[0] === la && cen[1] === lo) continue;          // country centroid, not a site
    if (gc(VIEW, [la, lo]) > 64) continue;                                                // faces away from this camera
    const k = `${Math.round(la * 2)},${Math.round(lo * 2)}`; if (seen.has(k)) continue; seen.add(k); out.push([la, lo]);
  }
  return out;
})();
const CHINA_HUBS: LL[] = [[26.4, 106.4], [41.0, 113.1], [35.7, 107.6], [37.5, 105.2], [40.8, 114.9], [31.3, 118.4], [30.4, 104.1], [24.8, 113.6]];
export const DATA_CENTRES: LL[] = [...epoch, ...CHINA_HUBS];

export const CABLES: LL[][] = [
  [[43.30, 5.37], [37.50, 15.09], [35.6, 24.0], [31.20, 29.92], [29.97, 32.55], [27.5, 34.0], [21.49, 39.19], [12.6, 43.4], [11.59, 43.15]],
  [[11.59, 43.15], [12.6, 51.0], [9.0, 66.0], [6.93, 79.85]],
  [[11.59, 43.15], [13.5, 50.0], [22.0, 60.0], [25.12, 56.33]],
  [[25.12, 56.33], [22.5, 62.0], [19.08, 72.88]],
  [[19.08, 72.88], [12.0, 73.5], [7.0, 77.0], [6.93, 79.85]],
  [[6.93, 79.85], [5.9, 95.0], [4.2, 99.5], [1.29, 103.85]],
  [[1.29, 103.85], [6.0, 106.5], [12.0, 110.5], [22.28, 114.16]],
  [[22.28, 114.16], [24.5, 119.5], [31.6, 121.8]],
  [[31.6, 121.8], [30.5, 128.0], [31.0, 131.5], [33.5, 137.5], [34.95, 139.95]],
  [[11.59, 43.15], [2.0, 47.5], [-4.05, 39.67]],
  [[42.15, 41.67], [43.0, 35.0], [43.21, 27.92]],
  [[43.30, 5.37], [41.38, 2.17], [36.0, -5.4], [37.95, -8.87]],
  [[55.47, 8.45], [54.0, 3.0], [52.48, 1.75]],
  [[59.33, 18.07], [59.8, 22.0], [60.17, 24.94]],
  [[54.09, 12.10], [55.37, 13.15]],
  [[35.10, 129.04], [33.88, 130.88]],
];
export const LANES: LL[][] = [
  [[31.0, 122.5], [24.5, 119.5], [21.9, 114.5], [12.0, 111.0], [5.0, 106.0], [1.2, 104.0], [4.0, 99.8], [6.0, 95.0], [5.6, 80.6], [10.0, 64.0],
    [12.2, 47.0], [12.6, 43.4], [20.0, 38.5], [27.5, 34.0], [29.9, 32.55], [31.3, 32.3], [34.0, 25.0], [37.2, 11.5], [37.5, 1.0], [35.95, -5.6],
    [37.0, -9.6], [43.2, -9.8], [48.6, -5.6], [50.6, 0.0], [51.0, 1.5], [51.95, 4.0], [53.9, 8.6]],
  [[26.6, 50.3], [26.5, 56.4], [22.6, 60.0], [14.0, 55.0], [12.2, 47.0]],
  [[22.6, 60.0], [10.0, 75.0], [5.6, 80.6]],
  [[34.8, 129.3], [30.0, 125.0], [24.5, 119.5]],
  [[19.0, 72.6], [22.6, 60.0]],
  [[69.2, 35.0], [70.8, 48.0], [70.4, 58.5], [72.5, 66.0], [73.3, 73.5]],   // Northern Sea Route, western leg (Murmansk to the Yamal)
];
export const POWER: LL[][] = [
  [[44.0, 87.3], [31.0, 118.7]], [[42.8, 93.5], [34.7, 113.6]], [[39.7, 98.5], [27.8, 112.9]], [[28.6, 104.4], [30.9, 121.5]],
  [[28.2, 101.6], [31.3, 120.6]], [[43.9, 116.0], [32.5, 119.9]], [[44.6, 120.9], [36.7, 118.5]], [[25.0, 101.5], [23.1, 113.3]],
  [[22.0, 82.6], [30.0, 76.9]], [[21.9, 83.4], [11.0, 77.8]], [[26.7, 93.2], [27.2, 78.0]], [[22.8, 69.7], [28.3, 76.2]],
  [[51.7, 75.3], [53.3, 69.4]], [[51.7, 75.3], [43.2, 76.9]],
  [[55.75, 37.6], [56.8, 60.6], [55.0, 73.4], [55.0, 82.9], [56.0, 92.9], [52.3, 104.3]],
  [[55.75, 37.6], [48.7, 44.5]], [[55.75, 37.6], [59.9, 30.3]],
  [[58.7, 6.7], [53.9, 9.4]],
  [[48.85, 2.35], [45.76, 4.84], [45.07, 7.69], [45.46, 9.19]],
  [[48.85, 2.35], [50.85, 4.35], [50.94, 6.96], [50.11, 8.68], [48.14, 11.58], [48.21, 16.37], [47.5, 19.04]],
  [[53.55, 10.0], [50.11, 8.68]],
  [[52.52, 13.4], [52.23, 21.0], [53.9, 27.57], [54.78, 32.05], [55.75, 37.6]],
  [[48.85, 2.35], [44.84, -0.58], [40.42, -3.7]],
  [[24.7, 46.7], [26.4, 50.1]], [[24.7, 46.7], [21.5, 39.2]],
  [[41.0, 28.98], [39.93, 32.86], [39.9, 41.27], [38.08, 46.29], [35.69, 51.39], [36.3, 59.6]],
  [[41.3, 69.24], [43.24, 76.9]],
  [[24.09, 32.9], [30.04, 31.24]],
  [[25.6, 68.4], [31.5, 74.3]],                                                     // Matiari-Lahore HVDC
  [[51.7, 75.3], [53.3, 69.4], [53.2, 63.6], [55.16, 61.4]],                         // Ekibastuz-Kokshetau-Kostanay-Chelyabinsk (1,150 kV route)
  [[52.8, 91.4], [53.76, 87.1], [55.0, 82.9]], [[56.15, 101.6], [52.3, 104.3]],      // Sayano-Shushenskaya; Bratsk
  [[41.3, 69.24], [39.65, 66.96], [39.77, 64.42], [37.6, 61.8], [37.95, 58.38]],    // Tashkent-Samarkand-Bukhara-Mary-Ashgabat
  [[6.85, 37.75], [-1.05, 36.35]], [[11.21, 35.09], [9.03, 38.74]],                 // Ethiopia-Kenya HVDC; GERD-Addis Ababa
  [[30.1, 31.7], [28.4, 36.6], [24.5, 39.6]],                                       // Egypt-Saudi interconnector
  [[35.69, 51.39], [32.65, 51.67], [29.6, 52.5], [27.2, 56.27]],                    // Tehran-Isfahan-Shiraz-Bandar Abbas
  [[55.75, 37.6], [55.8, 49.1], [53.2, 50.15]],                                     // Moscow-Kazan-Samara
  [[35.68, 139.7], [35.18, 136.9], [34.69, 135.5]], [[37.57, 126.98], [35.1, 129.04]],   // Tokyo-Nagoya-Osaka; Seoul-Busan
];
// [inclination deg, ascending node lon deg, phase of the growth start deg]
export const ORBITS: [number, number, number][] = [[53, 20, 0], [53, 110, 40], [53, 200, 80], [53, 290, 160], [43, 45, 280], [43, 225, 20],
  [70, 135, 120], [70, 315, 240], [97.6, 30, 200], [97.6, 120, 90], [97.6, 210, 300], [97.6, 300, 10]];
// the real launch sites the old version used: Dombarovsky (ICBM base, Orenburg) and Yumen (silo fields, Gansu)
export const LAUNCH_SITES: LL[] = [[51.1, 59.85], [40.1, 96.5]];
