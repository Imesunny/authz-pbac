export class GeoJsonGeometry {
  type: string;
  coordinates: number[][][];
}

export class GeoJson {
  type: string;
  properties: Record<string, any>;
  geometry: GeoJsonGeometry;
}

export class PolygonResponseDto {
  id: string;
  geoJson: GeoJson;
  name: string;
  center: number[];
  area: number;
  userId: string;
}
