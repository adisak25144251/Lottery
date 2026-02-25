
import { DrawData } from '../types';

export interface AstrologyData {
  moonPhase: number; // 0 to 1
  moonDegree: number; // 0 to 360
  sunSign: number; // 0 to 11
  rulingPlanet: string;
  intensity: number; // Derived strength 0-100
}

const PLANET_RULERS = ['Sunday (Sun)', 'Monday (Moon)', 'Tuesday (Mars)', 'Wednesday (Mercury)', 'Thursday (Jupiter)', 'Friday (Venus)', 'Saturday (Saturn)'];

// Simple heuristic ephemeris for research purposes
export const getAstrologyForDate = (dateStr: string): AstrologyData => {
  const date = new Date(dateStr);
  const timestamp = date.getTime();
  const dayOfWeek = date.getDay();

  // Reference date: 2000-01-01 is roughly a New Moon
  const refDate = new Date('2000-01-06').getTime(); 
  const lunarCycle = 29.530588 * 24 * 60 * 60 * 1000;
  const moonPhase = ((timestamp - refDate) % lunarCycle) / lunarCycle;
  
  // Normalized moon degree (0-360)
  const moonDegree = (moonPhase * 360) % 360;

  // Sun sign (approximate)
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const sunSign = Math.floor((dayOfYear / 365) * 12);

  // Intensity calculation based on moon proximity to nodes (simplified)
  const intensity = Math.abs(Math.sin(moonPhase * Math.PI * 2)) * 100;

  return {
    moonPhase,
    moonDegree,
    sunSign,
    rulingPlanet: PLANET_RULERS[dayOfWeek],
    intensity
  };
};

export interface AstroCorrelatedData {
  draw: DrawData;
  astro: AstrologyData;
}

export const getAstroHistory = (history: DrawData[]): AstroCorrelatedData[] => {
  return history.map(draw => ({
    draw,
    astro: getAstrologyForDate(draw.date)
  }));
};
