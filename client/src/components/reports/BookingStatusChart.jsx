import {
  Card,
  CardContent,
  Typography,
} from "@mui/material";

import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "#1976d2",
  "#2e7d32",
  "#ed6c02",
  "#d32f2f",
];

export default function BookingStatusChart({
  data = [],
}) {
  return (
    <Card>
      <CardContent>
        <Typography
          variant="h6"
          gutterBottom
        >
          Booking Status
        </Typography>

        {data.length === 0 ? (
          <Typography color="text.secondary">
            No booking status data available.
          </Typography>
        ) : (
          <ResponsiveContainer
            width="100%"
            height={320}
          >
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                outerRadius={100}
                label
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`${entry.status}-${index}`}
                    fill={
                      COLORS[
                        index % COLORS.length
                      ]
                    }
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}