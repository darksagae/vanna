// Supabase Edge Function for ML Fare Prediction
// Serverless ML processing for Vanna Route Optimization

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

interface FarePredictionRequest {
  route: {
    distance: number;
    duration: number;
    geometry?: any;
  };
  vehicleType: string;
  context?: {
    time?: string;
    weather?: string;
    demand?: string;
    location?: { lat: number; lng: number };
    traffic?: { severity: string };
  };
}

interface FarePredictionResponse {
  predictedFare: number;
  confidence: number;
  breakdown: {
    baseFare: number;
    demandAdjustment: number;
    timeAdjustment: number;
    weatherAdjustment: number;
    complexityAdjustment: number;
    historicalAdjustment: number;
  };
  factors: {
    demand: number;
    time: number;
    weather: number;
    complexity: number;
    historical: number;
  };
  algorithm: string;
  timestamp: string;
}

// Base fare rates for different vehicle types (UGX)
const BASE_FARES = {
  boda_boda: { base: 2000, perKm: 500, perMinute: 50 },
  tukutuku: { base: 3000, perKm: 800, perMinute: 80 },
  taxi: { base: 5000, perKm: 1200, perMinute: 120 },
  bus: { base: 1000, perKm: 200, perMinute: 20 }
};

Deno.serve(async (req: Request) => {
  try {
    // Handle CORS
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
      });
    }

    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { route, vehicleType, context = {} }: FarePredictionRequest = await req.json();

    if (!route || !vehicleType) {
      return new Response(JSON.stringify({ error: 'Route and vehicleType are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Calculate base fare
    const baseFare = calculateBaseFare(route, vehicleType);
    
    // 2. Calculate demand multiplier
    const demandMultiplier = await calculateDemandMultiplier(context, supabase);
    
    // 3. Calculate time multiplier
    const timeMultiplier = calculateTimeMultiplier(context.time);
    
    // 4. Calculate weather multiplier
    const weatherMultiplier = calculateWeatherMultiplier(context.weather);
    
    // 5. Calculate route complexity
    const complexityMultiplier = calculateRouteComplexity(route, context);
    
    // 6. Analyze historical patterns
    const historicalMultiplier = await analyzeHistoricalPatterns(route, vehicleType, context, supabase);
    
    // 7. Ensemble prediction
    const finalFare = ensemblePrediction({
      baseFare,
      demandMultiplier,
      timeMultiplier,
      weatherMultiplier,
      complexityMultiplier,
      historicalMultiplier
    });

    const response: FarePredictionResponse = {
      predictedFare: finalFare.fare,
      confidence: finalFare.confidence,
      breakdown: {
        baseFare: baseFare,
        demandAdjustment: Math.round((demandMultiplier - 1) * baseFare),
        timeAdjustment: Math.round((timeMultiplier - 1) * baseFare),
        weatherAdjustment: Math.round((weatherMultiplier - 1) * baseFare),
        complexityAdjustment: Math.round((complexityMultiplier - 1) * baseFare),
        historicalAdjustment: Math.round((historicalMultiplier - 1) * baseFare)
      },
      factors: {
        demand: demandMultiplier,
        time: timeMultiplier,
        weather: weatherMultiplier,
        complexity: complexityMultiplier,
        historical: historicalMultiplier
      },
      algorithm: 'Supabase Edge Function ML',
      timestamp: new Date().toISOString()
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error) {
    console.error('Error in ML fare prediction:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

// Helper Functions

function calculateBaseFare(route: any, vehicleType: string): number {
  const fare = BASE_FARES[vehicleType as keyof typeof BASE_FARES] || BASE_FARES.boda_boda;
  const distanceKm = (route.distance || 0) / 1000;
  const durationMinutes = (route.duration || 0) / 60;

  return fare.base + (distanceKm * fare.perKm) + (durationMinutes * fare.perMinute);
}

async function calculateDemandMultiplier(context: any, supabase: any): Promise<number> {
  const hour = context.time ? new Date(context.time).getHours() : new Date().getHours();
  const day = context.time ? new Date(context.time).getDay() : new Date().getDay();
  
  let demandMultiplier = 1.0;

  // Rush hour pricing
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    demandMultiplier = 1.4;
  }
  // Weekend pricing
  else if (day === 0 || day === 6) {
    demandMultiplier = 1.2;
  }
  // Late night/early morning
  else if (hour >= 22 || hour <= 5) {
    demandMultiplier = 1.3;
  }

  // Query real-time demand data from database
  try {
    const { data: trafficData } = await supabase
      .from('vanna.traffic')
      .select('congestion_level, severity')
      .eq('district', 'Kampala')
      .gte('detected_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()); // Last 30 minutes

    if (trafficData && trafficData.length > 0) {
      const avgCongestion = trafficData.reduce((sum: number, t: any) => sum + t.congestion_level, 0) / trafficData.length;
      if (avgCongestion > 0.7) {
        demandMultiplier *= 1.1;
      }
    }
  } catch (error) {
    console.log('Could not fetch traffic data:', error);
  }

  return demandMultiplier;
}

function calculateTimeMultiplier(time?: string): number {
  const hour = time ? new Date(time).getHours() : new Date().getHours();
  
  // Night premium
  if (hour >= 20 || hour <= 6) {
    return 1.15;
  }
  // Peak hours
  else if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    return 1.1;
  }
  
  return 1.0;
}

function calculateWeatherMultiplier(weather?: string): number {
  const weatherMultipliers: Record<string, number> = {
    'sunny': 1.0,
    'cloudy': 1.0,
    'rainy': 1.2,
    'stormy': 1.4,
    'foggy': 1.1
  };

  return weatherMultipliers[weather || 'sunny'] || 1.0;
}

function calculateRouteComplexity(route: any, context: any): number {
  let complexity = 1.0;

  // Distance complexity
  const distanceKm = (route.distance || 0) / 1000;
  if (distanceKm > 20) complexity += 0.1;
  if (distanceKm > 50) complexity += 0.1;

  // Duration complexity
  const durationMinutes = (route.duration || 0) / 60;
  if (durationMinutes > 30) complexity += 0.05;
  if (durationMinutes > 60) complexity += 0.1;

  // Traffic complexity
  if (context.traffic && context.traffic.severity === 'high') {
    complexity += 0.2;
  } else if (context.traffic && context.traffic.severity === 'medium') {
    complexity += 0.1;
  }

  return Math.min(complexity, 1.5); // Cap at 50% increase
}

async function analyzeHistoricalPatterns(route: any, vehicleType: string, context: any, supabase: any): Promise<number> {
  let historicalMultiplier = 1.0;

  try {
    // Query historical fare data
    const { data: historicalData } = await supabase
      .from('vanna.earnings')
      .select('amount, created_at')
      .eq('vehicle_type', vehicleType)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()); // Last 7 days

    if (historicalData && historicalData.length > 0) {
      const hour = context.time ? new Date(context.time).getHours() : new Date().getHours();
      const day = context.time ? new Date(context.time).getDay() : new Date().getDay();
      
      // Calculate average fare for similar time periods
      const similarPeriodData = historicalData.filter((record: any) => {
        const recordHour = new Date(record.created_at).getHours();
        const recordDay = new Date(record.created_at).getDay();
        return Math.abs(recordHour - hour) <= 2 && recordDay === day;
      });

      if (similarPeriodData.length > 0) {
        const avgHistoricalFare = similarPeriodData.reduce((sum: number, record: any) => sum + record.amount, 0) / similarPeriodData.length;
        const currentBaseFare = calculateBaseFare(route, vehicleType);
        
        if (avgHistoricalFare > currentBaseFare * 1.1) {
          historicalMultiplier = 1.05;
        } else if (avgHistoricalFare < currentBaseFare * 0.9) {
          historicalMultiplier = 0.95;
        }
      }
    }
  } catch (error) {
    console.log('Could not fetch historical data:', error);
  }

  return historicalMultiplier;
}

function ensemblePrediction(factors: any): { fare: number; confidence: number } {
  const {
    baseFare,
    demandMultiplier,
    timeMultiplier,
    weatherMultiplier,
    complexityMultiplier,
    historicalMultiplier
  } = factors;

  // Weighted ensemble
  const weights = {
    demand: 0.3,
    time: 0.2,
    weather: 0.15,
    complexity: 0.15,
    historical: 0.2
  };

  const finalMultiplier = 
    (demandMultiplier * weights.demand) +
    (timeMultiplier * weights.time) +
    (weatherMultiplier * weights.weather) +
    (complexityMultiplier * weights.complexity) +
    (historicalMultiplier * weights.historical);

  const finalFare = Math.round(baseFare * finalMultiplier / 100) * 100; // Round to nearest 100 UGX

  // Calculate confidence
  const multipliers = [demandMultiplier, timeMultiplier, weatherMultiplier, complexityMultiplier, historicalMultiplier];
  const average = multipliers.reduce((sum, m) => sum + m, 0) / multipliers.length;
  const variance = multipliers.reduce((sum, m) => sum + Math.pow(m - average, 2), 0) / multipliers.length;
  const standardDeviation = Math.sqrt(variance);
  const confidence = Math.max(0.6, Math.min(0.95, 1 - (standardDeviation / 2)));

  return {
    fare: finalFare,
    confidence: confidence
  };
}

