import { useEffect, useState } from "react";
import { Cloud, CloudRain, Sun, Snowflake, CloudFog, Wind } from "lucide-react";

type Current = { temp: number; code: number; wind: number };
type DayForecast = { date: string; tMax: number; tMin: number; code: number };
type WeatherData = { current: Current; forecast: DayForecast[]; city: string };

const codeMap = (c: number) => {
  if (c === 0) return { label: "Clear", Icon: Sun };
  if (c <= 3) return { label: "Cloudy", Icon: Cloud };
  if (c <= 48) return { label: "Fog", Icon: CloudFog };
  if (c <= 67) return { label: "Rain", Icon: CloudRain };
  if (c <= 77) return { label: "Snow", Icon: Snowflake };
  return { label: "Storm", Icon: Wind };
};

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const r = await fetch(
      `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&count=1&language=en`,
    );
    const j = await r.json();
    const place = j?.results?.[0];
    if (place?.name) return [place.name, place.admin1].filter(Boolean).join(", ");
  } catch {/* ignore */}
  return "Local Grid";
}

export function Weather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setErr("Geolocation unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const [res, city] = await Promise.all([
            fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=4&timezone=auto`,
            ).then((r) => r.json()),
            reverseGeocode(latitude, longitude),
          ]);
          const forecast: DayForecast[] = (res.daily?.time ?? []).map(
            (t: string, i: number) => ({
              date: t,
              tMax: Math.round(res.daily.temperature_2m_max[i]),
              tMin: Math.round(res.daily.temperature_2m_min[i]),
              code: res.daily.weather_code[i],
            }),
          );
          setData({
            current: {
              temp: Math.round(res.current.temperature_2m),
              code: res.current.weather_code,
              wind: Math.round(res.current.wind_speed_10m),
            },
            forecast: forecast.slice(1, 4),
            city,
          });
        } catch {
          setErr("Weather offline");
        }
      },
      () => setErr("Location denied"),
      { timeout: 8000 },
    );
  }, []);

  if (err) return <div className="text-xs text-muted-foreground">{err}</div>;
  if (!data)
    return <div className="text-xs text-muted-foreground animate-pulse">Scanning atmosphere…</div>;

  const { label, Icon } = codeMap(data.current.code);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <Icon className="h-10 w-10 neon-text" />
        <div className="min-w-0">
          <div className="font-display text-3xl neon-text">{data.current.temp}°C</div>
          <div className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground truncate">
            {label} · {data.current.wind} km/h · {data.city}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t border-neon/15 pt-3">
        {data.forecast.map((d) => {
          const map = codeMap(d.code);
          const Day = new Date(d.date).toLocaleDateString("en-US", { weekday: "short" });
          return (
            <div key={d.date} className="text-center">
              <div className="text-[9px] tracking-[0.25em] uppercase text-muted-foreground">
                {Day}
              </div>
              <map.Icon className="mx-auto my-1 h-4 w-4 neon-text" />
              <div className="text-[10px] font-mono">
                <span className="neon-text">{d.tMax}°</span>
                <span className="text-muted-foreground"> / {d.tMin}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
