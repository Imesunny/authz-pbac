export const getFileExtention = (fileName: string) => {
  const index = fileName.lastIndexOf(".");
  return index !== -1 ? fileName.substring(index + 1).toLowerCase() : "";
};

export const getMimeTypeFromName = (file: any) =>
  file?.type ? file.type : "application/octet-stream";

export const setTextLength = (text: string, length: number) => {
  if (text.length < length) return text;
  return text.slice(0, length).concat("...");
};

export const getWindDirection = (degree: number): string => {
  // Normalize the degree to be between 0 and 360
  const normalizedDegree = ((degree % 360) + 360) % 360;

  if (normalizedDegree >= 348.75 || normalizedDegree < 11.25) return "N";
  if (normalizedDegree >= 11.25 && normalizedDegree < 33.75) return "NNE";
  if (normalizedDegree >= 33.75 && normalizedDegree < 56.25) return "NE";
  if (normalizedDegree >= 56.25 && normalizedDegree < 78.75) return "ENE";
  if (normalizedDegree >= 78.75 && normalizedDegree < 101.25) return "E";
  if (normalizedDegree >= 101.25 && normalizedDegree < 123.75) return "ESE";
  if (normalizedDegree >= 123.75 && normalizedDegree < 146.25) return "SE";
  if (normalizedDegree >= 146.25 && normalizedDegree < 168.75) return "SSE";
  if (normalizedDegree >= 168.75 && normalizedDegree < 191.25) return "S";
  if (normalizedDegree >= 191.25 && normalizedDegree < 213.75) return "SSW";
  if (normalizedDegree >= 213.75 && normalizedDegree < 236.25) return "SW";
  if (normalizedDegree >= 236.25 && normalizedDegree < 258.75) return "WSW";
  if (normalizedDegree >= 258.75 && normalizedDegree < 281.25) return "W";
  if (normalizedDegree >= 281.25 && normalizedDegree < 303.75) return "WNW";
  if (normalizedDegree >= 303.75 && normalizedDegree < 326.25) return "NW";
  if (normalizedDegree >= 326.25 && normalizedDegree < 348.75) return "NNW";

  return "N";
};
