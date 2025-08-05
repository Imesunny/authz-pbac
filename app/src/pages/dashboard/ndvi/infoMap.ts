type InfoMapType = {
  [key: string]: {
    title: string;
    define: string;
    howToRead: string[];
  };
};
export const InfoMap: InfoMapType = {
  ndvi: {
    title: "NDVI (Normalized Difference Vegetation Index)",
    define:
      "NDVI shows how green and healthy the vegetation is. It tells you how well plants are growing",
    howToRead: [
      "High NDVI (closer to +1): Healthy, green plants",
      "Low NDVI (closer to 0 or negative): Bare soil, dead plants, or water",
    ],
  },

  evi: {
    title: "EVI (Enhanced Vegetation Index)",
    define:
      "EVI is similar to NDVI but works better in areas with dense forests or where there’s a lot of dust/cloud. It gives a clearer picture in complex vegetation.",
    howToRead: [
      "Higher EVI means healthier vegetation",
      "More stable even in hazy or forested areas",
    ],
  },

  evi2: {
    title: "EVI2 (Two-band Enhanced Vegetation Index)",
    define:
      "EVI2 is a simplified version of EVI, designed for when only two satellite bands are available (red and near-infrared). Still gives a good idea of vegetation health",
    howToRead: [
      "Same as EVI, but faster to compute and usable on more data types",
    ],
  },

  nri: {
    title: "NRI (Nitrogen Reflectance Index)",
    define:
      "NRI helps estimate nitrogen content in plants, which is crucial for fertilizer planning. More nitrogen = greener plants.",
    howToRead: [
      "Higher NRI: Likely higher nitrogen levels",
      "Helps decide if your crop needs more or less fertilizer",
    ],
  },

  dswi: {
    title: "DSWI (Dry Soil Wetness Index)",
    define:
      "DSWI tells you how dry the soil is. It's useful for irrigation planning and drought monitoring.",
    howToRead: ["Higher DSWI: Dryer soil", "Lower DSWI: Wetter soil"],
  },

  ndwi: {
    title: "NDWI (Normalized Difference Water Index)",
    define:
      "NDWI shows the amount of water in an area, mainly in vegetation and soil. Good for checking irrigation impact or water stress.",
    howToRead: [
      "Higher NDWI: More water (healthy, well-watered plants)",
      "Lower NDWI: Less water or water stress",
    ],
  },
};
