import {
  Card,
  CardContent,
  Typography,
} from "@mui/material";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ServicePopularityChart({
  data = [],
}) {
  return (
    <Card>
      <CardContent>
        <Typography
          variant="h6"
          gutterBottom
        >
          Popular Services
        </Typography>

        {data.length === 0 ? (
          <Typography color="text.secondary">
            No service popularity data available.
          </Typography>
        ) : (
          <ResponsiveContainer
            width="100%"
            height={320}
          >
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="service"
                interval={0}
                angle={-20}
                textAnchor="end"
                height={70}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                fill="#1976d2"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}