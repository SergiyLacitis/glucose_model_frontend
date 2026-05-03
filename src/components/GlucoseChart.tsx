import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GlucoseReading, PredictionResponse } from "../types/api";

interface GlucoseChartProps {
  readings: GlucoseReading[];
  prediction: PredictionResponse | null;
}

interface ChartPoint {
  ts: number;
  observed?: number;
  predicted?: number;
}

function formatTick(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatTooltipLabel(label: unknown): string {
  if (typeof label !== "number") return "";
  return new Date(label).toLocaleString();
}

function formatTooltipValue(value: unknown): string {
  if (typeof value !== "number") return "";
  return `${value.toFixed(1)} mg/dL`;
}

export function GlucoseChart({ readings, prediction }: GlucoseChartProps) {
  // Merge observed and predicted points by timestamp into a single series
  const points: ChartPoint[] = [];

  for (const r of readings) {
    points.push({ ts: new Date(r.ts).getTime(), observed: r.glucose });
  }

  if (prediction) {
    // Anchor the prediction line to the last observed point so the two lines connect
    const anchor: ChartPoint = {
      ts: new Date(prediction.last_observed_ts).getTime(),
      predicted: prediction.last_observed_glucose,
    };
    points.push(anchor);
    for (const p of prediction.predictions) {
      points.push({
        ts: new Date(p.ts).getTime(),
        predicted: p.glucose,
      });
    }
  }

  points.sort((a, b) => a.ts - b.ts);

  const lastObservedTs = prediction
    ? new Date(prediction.last_observed_ts).getTime()
    : null;

  if (points.length === 0) {
    return (
      <div className="bg-white border border-dashed border-gray-300 rounded p-8 text-center text-gray-500">
        No glucose readings yet.
      </div>
    );
  }

  return (
    <div
      className="bg-white border border-gray-200 rounded p-4"
      style={{ height: 380 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={points}
          margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
        >
          <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
          <XAxis
            dataKey="ts"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={formatTick}
            stroke="#888"
            fontSize={12}
          />
          <YAxis
            domain={[40, "auto"]}
            stroke="#888"
            fontSize={12}
            label={{
              value: "mg/dL",
              angle: -90,
              position: "insideLeft",
              fontSize: 12,
            }}
          />
          <Tooltip
            labelFormatter={formatTooltipLabel}
            formatter={formatTooltipValue}
          />
          <Legend />
          {/* Reference range commonly used for non-diabetic targets */}
          <ReferenceLine y={70} stroke="#fca5a5" strokeDasharray="4 4" />
          <ReferenceLine y={180} stroke="#fca5a5" strokeDasharray="4 4" />
          {lastObservedTs !== null && (
            <ReferenceLine
              x={lastObservedTs}
              stroke="#9ca3af"
              strokeDasharray="2 4"
            />
          )}
          <Line
            type="monotone"
            dataKey="observed"
            name="Observed"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Predicted"
            stroke="#dc2626"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
